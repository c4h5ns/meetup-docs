# デモ 02: マイクロサービスアーキテクチャ（デモE・F）

異言語の3サービス（**Node.js** の `gateway`、**Go** の `product-service`、**Python** の `recommend-service`）を Kubernetes 上で連携させ、障害の局所化・独立スケール・独立デプロイを実演します。

```text
[curl / Browser]
       │  http://localhost:8080/shop
       ▼
  gateway (Node.js)
   ├──▶ product-service (Go)       … 中核機能（商品情報）
   └──▶ recommend-service (Python) … 補助機能（おすすめ商品）
```

## 事前ビルド ＆ デプロイ

```bash
cd demos/part-6/02-microservices

# 3サービスのイメージをビルド
docker build -t shop-gateway:v1 ./gateway
docker build -t product-service:v1 ./product-service
docker build -t recommend-service:v1 ./recommend-service

# k3d クラスタへ取り込む
k3d image import shop-gateway:v1 product-service:v1 recommend-service:v1 -c meetup-demo

# マニフェスト適用
kubectl apply -f k8s/product.yaml -f k8s/recommend.yaml -f k8s/gateway.yaml
kubectl rollout status deployment/product-service deployment/recommend-service deployment/gateway
```

正常時の動作確認:

```bash
curl -s http://localhost:8080/shop
```

Go製 `product-service` と Python製 `recommend-service` の結果が統合されたJSONが返ります。

---

## デモE: 障害の局所化（フォールバック）

補助サービスである `recommend-service` を意図的に全停止しても、商品一覧の提供が止まらないことを確認します。

```bash
# recommend-service を停止（レプリカ0）
kubectl scale deployment/recommend-service --replicas=0

# 再度アクセス → 商品一覧は正常表示、おすすめ欄だけフォールバック応答になる
curl -s http://localhost:8080/shop

# 復旧（レプリカ1に戻す）
kubectl scale deployment/recommend-service --replicas=1
kubectl rollout status deployment/recommend-service
```

---

## デモF-1: サービス単位の独立スケール（HPA）

負荷の高い `recommend-service` だけが自動で増え、`product-service` や `gateway` は1台のまま無駄なく保たれる様子を確認します。

```bash
# recommend-service のみにHPAを適用
kubectl apply -f k8s/recommend-hpa.yaml
```

- **左画面（全サービスのPod数を監視）**:
  ```bash
  watch -n 2 "kubectl get hpa recommend-service-hpa && echo && kubectl get pods -l 'app in (gateway,product-service,recommend-service)'"
  ```
- **右画面（recommend-service の重い計算を呼び出す負荷を発生）**:
  ```bash
  kubectl run shop-load --rm -i --tty --image=busybox:1.36 -- /bin/sh -c \
    "while true; do wget -q -O- 'http://gateway/shop?heavy=1' >/dev/null; done"
  ```
  → `recommend-service` の Pod だけが `1 → 3 → 5` へ増え、`product-service` は `1` のまま変わりません。`Ctrl+C` で負荷を止めると縮退します。

---

## デモF-2: 異言語サービスの独立デプロイ

Go製の `product-service` には一切触れず、Python製の `recommend-service` だけを無停止で `v1 → v2` へ更新します。

```bash
# Pythonサービスだけ v2 に更新（おすすめ商品に新着アイテムが追加される）
kubectl set env deployment/recommend-service APP_VERSION=v2
kubectl rollout status deployment/recommend-service

# 結果確認（product-service の Pod名・起動時刻は変わらず、recommend だけ v2 になっている）
curl -s http://localhost:8080/shop
kubectl get pods -l 'app in (gateway,product-service,recommend-service)'
```

---

## 片付け（02のみ削除）

```bash
kubectl delete -f k8s/ --ignore-not-found
```

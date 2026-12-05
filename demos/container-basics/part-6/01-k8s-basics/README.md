# デモ 01: Kubernetesの基本機能（デモA〜D）

単一のデモ用HTTPアプリを使って、Kubernetesの主要なメリット4つを順番に実演できます。

## 事前ビルド ＆ デプロイ

```bash
cd demos/part-6/01-k8s-basics

# イメージをビルドして k3d クラスタへ取り込む
docker build -t demo-app:v1 ./app
k3d image import demo-app:v1 -c meetup-demo

# Deployment と Service / Ingress を適用
kubectl apply -f k8s/deployment.yaml -f k8s/service.yaml
kubectl rollout status deployment/demo-app
```

動作確認:

```bash
curl http://localhost:8080/
# 例: version=v1 pod=demo-app-xxxx node=k3d-meetup-demo-agent-0
```

---

## デモA: 負荷分散 ＆ オートヒーリング

ターミナルを2分割しておくと変化が見やすくなります。

- **左画面（監視）**:
  ```bash
  kubectl get pods -l app=demo-app -o wide -w
  ```
- **右画面（操作）**:
  ```bash
  # 1. 負荷分散の確認（Pod名が複数に切り替わる）
  for i in $(seq 1 6); do curl -s http://localhost:8080/; done

  # 2. Podを1つ強制削除 → 即座に新しいPodが生成され3台を維持
  kubectl delete pod $(kubectl get pods -l app=demo-app -o jsonpath='{.items[0].metadata.name}')

  # 3. アプリをハング状態にする → Liveness Probeが検知して自動再起動（RESTARTSが増える）
  curl -s http://localhost:8080/hang
  ```

---

## デモB: 無停止ローリングアップデート ＆ 不良リリースからの保護・ロールバック

- **左画面（リクエストを流し続ける）**:
  ```bash
  while true; do curl -s http://localhost:8080/; sleep 0.3; done
  ```
- **右画面（v1 → v2 へ無停止更新）**:
  ```bash
  kubectl set env deployment/demo-app APP_VERSION=v2
  ```
  → 左画面で1回もエラーを出さずに `v1` から `v2` へ切り替わります。

- **右画面（壊れた v3 をデプロイしてロールバック）**:
  ```bash
  # Readiness Probe が常に失敗する設定を投入
  kubectl set env deployment/demo-app APP_VERSION=v3 BROKEN_READY=true

  # 新Podが Ready にならず止まるが、左画面では v2 のまま無停止で応答し続ける
  kubectl get pods -l app=demo-app

  # ロールバックで即座に v2 へ復旧
  kubectl rollout undo deployment/demo-app
  ```

---

## デモC: オートスケーリング（HPA）

```bash
# まずレプリカを1にしてHPAを適用
kubectl scale deployment/demo-app --replicas=1
kubectl apply -f k8s/hpa.yaml
```

- **左画面（HPAとPod数の監視）**:
  ```bash
  watch -n 2 "kubectl get hpa demo-app-hpa && echo && kubectl get pods -l app=demo-app"
  ```
- **右画面（負荷発生 → 30〜60秒ほど待つ）**:
  ```bash
  # クラスタ内から並列で /heavy を叩く負荷生成Podを起動
  kubectl run load-gen --rm -i --tty --image=busybox:1.36 -- /bin/sh -c \
    "while true; do wget -q -O- http://demo-app/heavy >/dev/null; done"
  ```
  → CPU使用率が50%を超えると Pod が `1 → 3 → 5` へ自動スケールします。`Ctrl+C` で負荷を止めると数十秒後に縮退します。

```bash
# デモC終了後にHPAを外して3レプリカへ戻す場合
kubectl delete -f k8s/hpa.yaml
kubectl scale deployment/demo-app --replicas=3
```

---

## デモD: ノード障害からの自動退避（マルチノード）

```bash
# Podがどのノードに配置されているか確認
kubectl get pods -l app=demo-app -o wide

# agent-0 をメンテナンス退避（または擬似障害として停止）
kubectl drain k3d-meetup-demo-agent-0 --ignore-daemonsets --delete-emptydir-data

# agent-0 にいた Pod が別ノードへ自動で再配置されたことを確認
kubectl get pods -l app=demo-app -o wide

# デモ後にノードを復帰
kubectl uncordon k3d-meetup-demo-agent-0
```

> よりリアルな「サーバー急死」を見せたい場合は `docker stop k3d-meetup-demo-agent-0` でも再現できます（k8sのデフォルトのNode判定タイムアウトは約40秒〜5分かかるため、ライブデモで素早く見せる場合は `kubectl drain` がおすすめです）。

---

## 片付け（01のみ削除）

```bash
kubectl delete -f k8s/ --ignore-not-found
```

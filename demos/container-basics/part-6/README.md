# 第6回 Kubernetes・マイクロサービス デモ環境（k3d）

Docker上で動作する軽量マルチノードKubernetes環境 **k3d**（k3s in Docker）を使って、Kubernetesおよびマイクロサービスのメリットを体験するためのサンプル集です。

すべてのサンプルアプリは外部パッケージに依存せず（標準ライブラリのみ）、ローカルビルドしたイメージを `k3d image import` で取り込むため、外部レジストリなしでそのまま実行できます。

## ディレクトリ構成

```text
demos/container-basics/part-6/
├── k3d.sh                 # ホストにk3dを入れずにDocker上で実行するラッパー
├── k3d-config.yaml        # 1 server + 2 agents のマルチノードクラスタ設定
├── 01-k8s-basics/         # デモA〜D: 自己修復・無停止更新・HPA・ノード障害
└── 02-microservices/      # デモE〜F: 障害の局所化・独立スケール・独立デプロイ
```

## 事前準備

必要なツール: `docker`, `kubectl`

`k3d` 本体をホストにインストールしなくても、同梱の `./k3d.sh` 経由で Docker コンテナ上の `k3d` を実行できます。

## 1. k3d クラスタの作成

`k3d-config.yaml` を使って、Control Plane 1台 ＋ Worker Node 2台のクラスタを作成します（`localhost:8080` がクラスタ内の Ingress に転送されます）。

```bash
cd demos/container-basics/part-6
./k3d.sh cluster create --config k3d-config.yaml

# ノードが3台（server-0, agent-0, agent-1）Readyになることを確認
kubectl get nodes
```

> k3d（k3s）には **Traefik（Ingress Controller）** と **metrics-server（HPA用）** が標準で含まれているため、追加インストールなしで Ingress とオートスケーリングが動作します。

## 2. 各デモの実行

- **Kubernetesの基本機能デモ（デモA〜D）**: [01-k8s-basics/README.md](./01-k8s-basics/README.md)
  - デモA: 負荷分散 ＆ オートヒーリング（Pod削除・Liveness Probeによるハング自動復旧）
  - デモB: 無停止ローリングアップデート ＆ 不良リリース保護・ロールバック
  - デモC: オートスケーリング（HPA）
  - デモD: ノード障害からの自動退避（マルチノード）
- **マイクロサービスデモ（デモE〜F）**: [02-microservices/README.md](./02-microservices/README.md)
  - デモE: 障害の局所化（補助サービス停止時のフォールバック）
  - デモF: サービス単位の独立スケール ＆ 異言語サービスの独立デプロイ

※ 各デモの README で `k3d ...` と書かれている部分は `./k3d.sh ...`（サブディレクトリからは `../k3d.sh ...`）に読み替えて実行できます。

## 3. 片付け（クラスタの削除）

デモ終了後、以下のコマンドでクラスタと関連コンテナを丸ごと削除できます。

```bash
./k3d.sh cluster delete meetup-demo
```

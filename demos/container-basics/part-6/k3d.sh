#!/usr/bin/env bash
set -euo pipefail

# k3d コンテナが root 権限で新規作成するのを防ぐため事前に用意
mkdir -p "${HOME}/.kube"
touch "${HOME}/.kube/config"

DOCKER_GID="$(stat -c '%g' /var/run/docker.sock 2>/dev/null || stat -f '%g' /var/run/docker.sock)"

TTY_ARGS=()
if [ -t 0 ] && [ -t 1 ]; then
  TTY_ARGS=(-it)
fi

exec docker run --rm "${TTY_ARGS[@]}" \
  --user "$(id -u):${DOCKER_GID}" \
  --network host \
  --tmpfs /tmp:rw,mode=1777 \
  -e HOME=/tmp \
  -e KUBECONFIG=/kube/config \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v "${HOME}/.kube:/kube" \
  -v "${PWD}:/work" \
  -w /work \
  ghcr.io/k3d-io/k3d:5 "$@"

#!/bin/bash
#
docker run \
  -p 3030:3030 \
  -v ./podman.env:/app/.env \
  -v ../ka_dzo/:/app/public/ka_dzo \
  --network=host \
  seaf-archtool-core-sber:3.19.0

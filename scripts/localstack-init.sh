#!/bin/sh
# # scripts/localstack-init.sh
set -eu
echo "waiting for LocalStack..."
sleep 8
ENDPOINT="${LOCALSTACK_ENDPOINT:-http://localstack:4566}"
export AWS_ACCESS_KEY_ID="${AWS_ACCESS_KEY_ID:-test}"
export AWS_SECRET_ACCESS_KEY="${AWS_SECRET_ACCESS_KEY:-test}"
export AWS_DEFAULT_REGION="${AWS_DEFAULT_REGION:-us-east-1}"

aws --endpoint-url="$ENDPOINT" sqs create-queue --queue-name webhook-ms-events 2>/dev/null || true

aws --endpoint-url="$ENDPOINT" dynamodb create-table \
  --table-name webhook-routes \
  --billing-mode PAY_PER_REQUEST \
  --attribute-definitions \
    AttributeName=id,AttributeType=S \
    AttributeName=source,AttributeType=S \
    AttributeName=eventType,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --global-secondary-indexes \
    "[{\"IndexName\":\"source-event-type-index\",\"KeySchema\":[{\"AttributeName\":\"source\",\"KeyType\":\"HASH\"},{\"AttributeName\":\"eventType\",\"KeyType\":\"RANGE\"}],\"Projection\":{\"ProjectionType\":\"ALL\"}}]" \
  2>/dev/null || true

echo "localstack-init done"

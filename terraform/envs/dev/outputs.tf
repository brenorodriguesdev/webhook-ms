# # terraform/envs/dev/outputs.tf
output "sqs_queue_url" {
  value = module.sqs.queue_url
}

output "sqs_dlq_url" {
  value = module.sqs.dlq_url
}

output "dynamodb_table_name" {
  value = module.dynamodb.table_name
}

output "iam_api_policy_arn" {
  value = module.iam.api_policy_arn
}

output "iam_worker_policy_arn" {
  value = module.iam.worker_policy_arn
}

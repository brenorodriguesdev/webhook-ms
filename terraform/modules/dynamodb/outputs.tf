# # terraform/modules/dynamodb/outputs.tf
output "table_name" {
  value = aws_dynamodb_table.webhook_routes.name
}

output "table_arn" {
  value = aws_dynamodb_table.webhook_routes.arn
}

# # terraform/modules/dynamodb/main.tf
resource "aws_dynamodb_table" "webhook_routes" {
  name         = var.table_name
  billing_mode = var.billing_mode

  hash_key = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "source"
    type = "S"
  }

  attribute {
    name = "eventType"
    type = "S"
  }

  global_secondary_index {
    name            = "source-event-type-index"
    hash_key        = "source"
    range_key       = "eventType"
    projection_type = "ALL"
  }

  tags = var.tags
}

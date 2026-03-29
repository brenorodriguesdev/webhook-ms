# # terraform/envs/dev/main.tf
locals {
  name_prefix = "${var.project_name}-${var.environment}"
  default_tags = merge(var.tags, {
    ManagedBy = "terraform"
  })
}

module "sqs" {
  source                       = "../../modules/sqs"
  queue_name                   = "${local.name_prefix}-events"
  visibility_timeout_seconds   = 120
  receive_wait_time_seconds    = 20
  max_receive_count            = 5
  tags                         = local.default_tags
}

module "dynamodb" {
  source     = "../../modules/dynamodb"
  table_name = "${local.name_prefix}-webhook-routes"
  tags       = local.default_tags
}

module "iam" {
  source             = "../../modules/iam"
  name_prefix        = local.name_prefix
  sqs_queue_arn      = module.sqs.queue_arn
  dynamodb_table_arn = module.dynamodb.table_arn
}

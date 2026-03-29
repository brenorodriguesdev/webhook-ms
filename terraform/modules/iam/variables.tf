# # terraform/modules/iam/variables.tf
variable "name_prefix" {
  type = string
}

variable "sqs_queue_arn" {
  type = string
}

variable "dynamodb_table_arn" {
  type = string
}

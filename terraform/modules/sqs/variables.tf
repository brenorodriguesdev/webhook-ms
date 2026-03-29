# # terraform/modules/sqs/variables.tf
variable "queue_name" {
  type = string
}

variable "visibility_timeout_seconds" {
  type    = number
  default = 120
}

variable "receive_wait_time_seconds" {
  type    = number
  default = 20
}

variable "max_receive_count" {
  type    = number
  default = 5
}

variable "tags" {
  type    = map(string)
  default = {}
}

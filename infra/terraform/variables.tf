variable "location" {
  description = "Azure region for the deployment."
  type        = string
  default     = "denmarkeast"
}

variable "resource_group_name" {
  description = "Name of the Azure resource group."
  type        = string
  default     = "boardgameapp-prod"
}

variable "vm_name" {
  description = "Name of the Linux virtual machine."
  type        = string
  default     = "boardgameapp-prod"
}

variable "vm_size" {
  description = "Azure VM SKU."
  type        = string
  default     = "Standard_B2s_v2"
}

variable "dockerhub_username" {
  description = "Docker Hub namespace used by the CI workflow's published images."
  type        = string

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9_-]{0,29}$", var.dockerhub_username))
    error_message = "Use a Docker Hub username or organization name with lowercase letters, digits, underscores, or hyphens."
  }
}

variable "letsencrypt_email" {
  description = "Email address used for Let's Encrypt certificate registration and expiry notices."
  type        = string
  default     = "lateexairu@gmail.com"

  validation {
    condition     = can(regex("^[^@[:space:]]+@[^@[:space:]]+\\.[^@[:space:]]+$", var.letsencrypt_email))
    error_message = "Set a valid email address for Let's Encrypt certificate registration."
  }
}

variable "github_repository" {
  description = "GitHub owner/repository allowed to use the deployment identity."
  type        = string
  default     = "late-exairu/boardgameapp"

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.github_repository))
    error_message = "Use the GitHub owner/repository format."
  }
}

variable "github_repository_owner_id" {
  description = "Immutable GitHub owner ID used in the Actions OIDC subject."
  type        = string
  default     = "5775252"

  validation {
    condition     = can(regex("^[0-9]+$", var.github_repository_owner_id))
    error_message = "The GitHub owner ID must contain only digits."
  }
}

variable "github_repository_id" {
  description = "Immutable GitHub repository ID used in the Actions OIDC subject."
  type        = string
  default     = "1499458885"

  validation {
    condition     = can(regex("^[0-9]+$", var.github_repository_id))
    error_message = "The GitHub repository ID must contain only digits."
  }
}

variable "admin_username" {
  description = "Linux administrator account name."
  type        = string
  default     = "azureuser"

  validation {
    condition     = can(regex("^[a-z_][a-z0-9_-]*$", var.admin_username))
    error_message = "Use a Linux account name containing lowercase letters, digits, underscores, and hyphens."
  }
}

variable "admin_ssh_public_key_path" {
  description = "Path to the SSH public key used to access the VM."
  type        = string
  default     = "~/.ssh/boardgameapp_azure.pub"
}

variable "admin_ssh_private_key_path" {
  description = "Path to the matching SSH private key, used in the example SSH command."
  type        = string
  default     = "~/.ssh/boardgameapp_azure"
}

variable "admin_ssh_source_cidr" {
  description = "Public IPv4 CIDR allowed to connect to SSH, usually your address with /32."
  type        = string

  validation {
    condition     = can(cidrhost(var.admin_ssh_source_cidr, 0)) && !strcontains(var.admin_ssh_source_cidr, ":") && var.admin_ssh_source_cidr != "0.0.0.0/0"
    error_message = "Set a valid IPv4 CIDR for your trusted SSH source; 0.0.0.0/0 is not allowed."
  }
}


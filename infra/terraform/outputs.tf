output "public_ip_address" {
  description = "Public IPv4 address of the VM."
  value       = azurerm_public_ip.app.ip_address
}

output "application_url" {
  description = "Temporary HTTP URL. Configure TLS before real user accounts or data."
  value       = "http://${azurerm_public_ip.app.ip_address}"
}

output "ssh_command" {
  description = "SSH command using the configured private key path."
  value       = "ssh -i ${pathexpand(var.admin_ssh_private_key_path)} ${var.admin_username}@${azurerm_public_ip.app.ip_address}"
}

output "github_actions_client_id" {
  description = "Client ID for the GitHub Actions OIDC login."
  value       = azurerm_user_assigned_identity.github_deploy.client_id
}

output "azure_tenant_id" {
  description = "Tenant ID to configure as a GitHub Actions repository variable."
  value       = data.azurerm_client_config.current.tenant_id
}

output "azure_subscription_id" {
  description = "Subscription ID to configure as a GitHub Actions repository variable."
  value       = data.azurerm_client_config.current.subscription_id
}

output "resource_group_name" {
  description = "Resource group name to configure as a GitHub Actions repository variable."
  value       = azurerm_resource_group.app.name
}

output "vm_name" {
  description = "VM name to configure as a GitHub Actions repository variable."
  value       = azurerm_linux_virtual_machine.app.name
}

# Azure VM deployment

This Terraform configuration creates an Ubuntu VM, a static public IP, an NSG, and a GitHub Actions OIDC identity. On first boot it installs Docker Compose, Nginx, and Certbot, requests a Let's Encrypt certificate for the Azure public IP's DNS name, enables HTTPS with HTTP-to-HTTPS redirection, generates application secrets on the VM, and pulls the `latest` images from Docker Hub. The application uses secure refresh-token cookies. The database and avatar files remain in Compose volumes on the VM's OS disk.

## Requirements

- Terraform 1.5 or later
- Azure CLI, authenticated with `az login`
- An SSH key pair
- Docker Hub images published by the repository's GitHub Actions workflow
- Public Docker Hub repositories so the VM can pull without registry credentials

Select the Azure subscription before applying:

```sh
az account set --subscription "<subscription-id>"
```

Set the allowed SSH source to your public IPv4 address with a `/32` mask. For example:

```sh
curl -4 https://ifconfig.me
```

Before creating the VM, configure the GitHub repository secrets `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` as described in the root README, then push a commit to `main` so the workflow publishes the `latest` images.

## Create the deployment

Copy the example variables file and edit it. Set `admin_ssh_source_cidr` to the public IP returned above followed by `/32`, set your Docker Hub username, and verify the SSH key paths. The actual `terraform.tfvars` file is ignored by Git:

```sh
cp terraform.tfvars.example terraform.tfvars
nano terraform.tfvars
```

Then run these commands from this directory:

```sh
terraform init
terraform plan
terraform apply
```

Terraform reads `terraform.tfvars` automatically for `plan`, `apply`, and `destroy`. `terraform init` initializes providers and does not use these variable values.

The default region is `denmarkeast` and VM size is `Standard_B2s_v2`. The example file includes the other configurable values too. The Azure identity used by Terraform must be allowed to create the network and VM resources, a user-assigned identity, a custom role, and a role assignment.

Terraform reports the HTTPS app URL, SSH command, and identifiers for the GitHub Actions identity. The app URL uses the Azure DNS name created for the static public IP. Certificate issuance requires that DNS name to resolve to the VM and inbound ports 80 and 443 to be reachable. First boot obtains the certificate and starts the app; Certbot's Snap installation manages automatic renewal. Wait for cloud-init to finish:

```sh
ssh azureuser@<public-ip> 'sudo cloud-init status --wait'
```

Check startup logs if needed:

```sh
ssh azureuser@<public-ip> 'sudo tail -n 100 /var/log/cloud-init-output.log'
ssh azureuser@<public-ip> 'cd /opt/boardgameapp && sudo docker compose -f compose.prod.yaml ps'
```

## Enable automatic deployments

The workflow publishes both images with the commit SHA, then calls Azure VM Run Command to invoke the VM's deployment script. It runs only after backend, frontend, Compose, and image-build jobs succeed on a push to `main`, and is skipped until the Azure repository variables below are set. The Azure identity uses OIDC; no Azure client secret or inbound SSH access from GitHub runners is needed.

In the GitHub repository's **Settings → Secrets and variables → Actions → Variables**, add:

| Variable | Value |
| --- | --- |
| `AZURE_CLIENT_ID` | Terraform output `github_actions_client_id` |
| `AZURE_TENANT_ID` | Terraform output `azure_tenant_id` |
| `AZURE_SUBSCRIPTION_ID` | Terraform output `azure_subscription_id` |
| `AZURE_RESOURCE_GROUP` | Terraform output `resource_group_name` |
| `AZURE_VM_NAME` | Terraform output `vm_name` |

The Docker Hub namespace must match the Terraform `dockerhub_username` value and the `DOCKERHUB_USERNAME` Actions secret. Keep both image repositories public so the VM can pull them without storing a registry token there. The OIDC trust is restricted to this repository's `main` branch and uses GitHub's immutable owner/repository IDs. For a different repository, update `github_repository`, `github_repository_owner_id`, and `github_repository_id` before applying.

To redeploy a commit manually, pass its full 40-character SHA:

```sh
ssh azureuser@<public-ip> 'sudo /usr/local/sbin/boardgameapp-deploy <commit-sha>'
```

The script pulls both images before restarting the services and records the deployed SHA in `.env`. The GitHub workflow invokes the same script automatically with the just-published commit SHA.

## Existing VMs and production data

The cloud-init configuration runs only when a VM is created. Azure may require replacing the VM to apply changes to its custom data; replacing it removes the database and avatar volumes on its OS disk. Back up or migrate that data before applying a plan that replaces the VM. For an existing VM, install and configure Certbot separately rather than recreating the VM just to apply this bootstrap configuration.

Plan off-VM database and avatar backups. The current volumes are on the VM disk and are not an independent backup. `terraform destroy` removes the Azure resources and their VM data.

## Remove the deployment

```sh
terraform destroy
```

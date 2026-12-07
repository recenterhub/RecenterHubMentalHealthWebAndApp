# AWS Migration Guide for RecenterHub
## HIPAA-Compliant Cloud Infrastructure with Business Associate Agreement (BAA)

This document outlines the migration path from Supabase to AWS cloud infrastructure with HIPAA compliance through a Business Associate Agreement.

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [AWS Services Architecture](#aws-services-architecture)
4. [Step-by-Step Migration](#step-by-step-migration)
5. [HIPAA Compliance & BAA](#hipaa-compliance--baa)
6. [Security Implementation](#security-implementation)
7. [Cost Estimation](#cost-estimation)
8. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Overview

### Why AWS for HIPAA Compliance?

- **BAA Availability**: AWS offers a Business Associate Agreement (BAA) for HIPAA compliance
- **Comprehensive Services**: Full suite of HIPAA-eligible services
- **Enterprise Security**: Advanced security features and compliance certifications
- **Scalability**: Global infrastructure with multi-region support
- **Compliance Tools**: AWS Artifact, Config, CloudTrail for compliance management

### Current Stack vs. AWS Stack

| Component | Current (Supabase) | Target (AWS) |
|-----------|-------------------|--------------|
| Authentication | Supabase Auth | AWS Cognito |
| Database | PostgreSQL (Supabase) | Amazon RDS PostgreSQL / Aurora |
| Storage | Supabase Storage | Amazon S3 |
| Functions | Supabase Edge Functions | AWS Lambda |
| API | Hono on Edge Functions | API Gateway + Lambda |
| Hosting | Figma Make Platform | AWS Amplify / CloudFront + S3 |
| Monitoring | Supabase Dashboard | CloudWatch, X-Ray |

---

## Prerequisites

### 1. AWS Account Setup

```bash
# Create AWS account at https://aws.amazon.com
# Enable MFA for root account
# Create IAM users with least-privilege access
```

### 2. Request BAA from AWS

1. Sign in to AWS Console
2. Navigate to AWS Artifact (https://console.aws.amazon.com/artifact/)
3. Download and review the AWS BAA
4. Accept the BAA electronically through AWS Artifact
5. Ensure all services used are HIPAA-eligible

**HIPAA-Eligible AWS Services for RecenterHub:**
- Amazon Cognito ✓
- Amazon RDS (PostgreSQL) ✓
- Amazon Aurora ✓
- Amazon S3 ✓
- AWS Lambda ✓
- Amazon API Gateway ✓
- Amazon CloudFront ✓
- AWS CloudTrail ✓
- Amazon CloudWatch ✓
- AWS Secrets Manager ✓
- AWS KMS (Key Management Service) ✓

### 3. Install AWS Tools

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure AWS CLI
aws configure

# Install AWS CDK (Infrastructure as Code)
npm install -g aws-cdk

# Install Amplify CLI
npm install -g @aws-amplify/cli
```

---

## AWS Services Architecture

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      CloudFront CDN                          │
│                  (HTTPS, WAF Protection)                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                    S3 Static Hosting                         │
│            (React App, encrypted at rest)                    │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                    API Gateway (REST)                        │
│              (Authentication, Rate Limiting)                 │
└──────┬────────────────────┬────────────────────┬────────────┘
       │                    │                    │
┌──────┴────────┐  ┌────────┴────────┐  ┌───────┴──────────┐
│  Lambda       │  │  Lambda         │  │   Lambda         │
│  (Auth)       │  │  (API)          │  │   (MFA/WebAuthn) │
└──────┬────────┘  └────────┬────────┘  └───────┬──────────┘
       │                    │                    │
       │         ┌──────────┴────────────────────┘
       │         │
┌──────┴─────────┴────────────────────────────────────────────┐
│                   Amazon Cognito                             │
│        (User Pools, Identity Pools, MFA)                     │
└──────────────────────────────────────────────────────────────┘
       │
┌──────┴──────────────────────────────────────────────────────┐
│             Amazon RDS PostgreSQL (Encrypted)                │
│              (Multi-AZ, Automated Backups)                   │
└──────────────────────────────────────────────────────────────┘
       │
┌──────┴──────────────────────────────────────────────────────┐
│                    Amazon S3                                 │
│        (File Storage, Encrypted with KMS)                    │
└──────────────────────────────────────────────────────────────┘
       │
┌──────┴──────────────────────────────────────────────────────┐
│                 AWS CloudWatch                               │
│         (Logging, Monitoring, Alarms)                        │
└──────────────────────────────────────────────────────────────┘
```

---

## Step-by-Step Migration

### Phase 1: Infrastructure Setup (Week 1)

#### 1. Set Up VPC and Networking

```bash
# Create VPC with private and public subnets
aws ec2 create-vpc --cidr-block 10.0.0.0/16 --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=recenterhub-vpc}]'

# Create subnets (2 public, 2 private for Multi-AZ)
aws ec2 create-subnet --vpc-id <vpc-id> --cidr-block 10.0.1.0/24 --availability-zone us-east-1a
aws ec2 create-subnet --vpc-id <vpc-id> --cidr-block 10.0.2.0/24 --availability-zone us-east-1b

# Set up NAT Gateway for private subnets
# Configure security groups
```

#### 2. Set Up KMS Encryption Keys

```bash
# Create KMS key for database encryption
aws kms create-key --description "RecenterHub RDS Encryption Key" --key-policy file://kms-policy.json

# Create KMS key for S3 encryption
aws kms create-key --description "RecenterHub S3 Encryption Key"

# Create KMS key for Cognito
aws kms create-key --description "RecenterHub Cognito Encryption Key"
```

#### 3. Set Up RDS PostgreSQL

```bash
# Create DB subnet group
aws rds create-db-subnet-group \
  --db-subnet-group-name recenterhub-db-subnet \
  --db-subnet-group-description "RecenterHub Database Subnet Group" \
  --subnet-ids <subnet-id-1> <subnet-id-2>

# Create RDS instance with encryption
aws rds create-db-instance \
  --db-instance-identifier recenterhub-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.4 \
  --master-username admin \
  --master-user-password <secure-password> \
  --allocated-storage 100 \
  --storage-encrypted \
  --kms-key-id <kms-key-id> \
  --multi-az \
  --backup-retention-period 30 \
  --preferred-backup-window "03:00-04:00" \
  --db-subnet-group-name recenterhub-db-subnet \
  --vpc-security-group-ids <security-group-id> \
  --enable-cloudwatch-logs-exports '["postgresql"]' \
  --deletion-protection
```

#### 4. Set Up S3 Buckets

```bash
# Create S3 bucket for static hosting
aws s3api create-bucket \
  --bucket recenterhub-frontend \
  --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket recenterhub-frontend \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket recenterhub-frontend \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "aws:kms",
        "KMSMasterKeyID": "<kms-key-id>"
      }
    }]
  }'

# Create S3 bucket for user uploads
aws s3api create-bucket \
  --bucket recenterhub-uploads \
  --region us-east-1

# Configure lifecycle policies and CORS
```

### Phase 2: Authentication Migration (Week 2)

#### 1. Set Up Cognito User Pool

```bash
# Create Cognito User Pool
aws cognito-idp create-user-pool \
  --pool-name recenterhub-users \
  --policies '{
    "PasswordPolicy": {
      "MinimumLength": 12,
      "RequireUppercase": true,
      "RequireLowercase": true,
      "RequireNumbers": true,
      "RequireSymbols": true
    }
  }' \
  --mfa-configuration OPTIONAL \
  --user-attribute-update-settings '{
    "AttributesRequireVerificationBeforeUpdate": ["email"]
  }' \
  --schema '[
    {"Name": "email", "Required": true, "Mutable": false},
    {"Name": "name", "Required": true, "Mutable": true},
    {"Name": "custom:isProfessional", "AttributeDataType": "String", "Mutable": true},
    {"Name": "custom:country", "AttributeDataType": "String", "Mutable": true}
  ]'

# Enable MFA
aws cognito-idp set-user-pool-mfa-config \
  --user-pool-id <pool-id> \
  --software-token-mfa-configuration Enabled=true \
  --mfa-configuration OPTIONAL
```

#### 2. Create App Client

```bash
aws cognito-idp create-user-pool-client \
  --user-pool-id <pool-id> \
  --client-name recenterhub-web \
  --generate-secret \
  --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_REFRESH_TOKEN_AUTH ALLOW_USER_SRP_AUTH \
  --read-attributes email name custom:isProfessional custom:country \
  --write-attributes name
```

#### 3. Migrate Users

```javascript
// migration-script.js
const AWS = require('aws-sdk');
const { createClient } = require('@supabase/supabase-js');

const cognito = new AWS.CognitoIdentityServiceProvider();
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function migrateUsers() {
  // Get all users from Supabase
  const { data: users } = await supabase.auth.admin.listUsers();

  for (const user of users.users) {
    // Create user in Cognito
    await cognito.adminCreateUser({
      UserPoolId: USER_POOL_ID,
      Username: user.email,
      UserAttributes: [
        { Name: 'email', Value: user.email },
        { Name: 'email_verified', Value: 'true' },
        { Name: 'name', Value: user.user_metadata.name },
      ],
      MessageAction: 'SUPPRESS', // Don't send welcome email
    }).promise();

    // Import user's MFA settings if enabled
    // Migrate user profile data to RDS
  }
}
```

### Phase 3: Backend Migration (Week 3-4)

#### 1. Create Lambda Functions

```bash
# Package Lambda function
cd lambda/auth
npm install
zip -r function.zip .

# Create Lambda function
aws lambda create-function \
  --function-name recenterhub-auth \
  --runtime nodejs20.x \
  --role <lambda-execution-role-arn> \
  --handler index.handler \
  --zip-file fileb://function.zip \
  --timeout 30 \
  --memory-size 512 \
  --environment Variables='{
    "DB_HOST":"<rds-endpoint>",
    "DB_NAME":"recenterhub",
    "USER_POOL_ID":"<cognito-pool-id>"
  }' \
  --vpc-config SubnetIds=<subnet-ids>,SecurityGroupIds=<security-group-ids>
```

#### 2. Create API Gateway

```bash
# Create REST API
aws apigateway create-rest-api \
  --name recenterhub-api \
  --description "RecenterHub API" \
  --endpoint-configuration types=REGIONAL

# Create Cognito authorizer
aws apigateway create-authorizer \
  --rest-api-id <api-id> \
  --name cognito-authorizer \
  --type COGNITO_USER_POOLS \
  --provider-arns <user-pool-arn> \
  --identity-source method.request.header.Authorization
```

#### 3. Database Migration

```sql
-- Export from Supabase
pg_dump -h <supabase-host> -U postgres -d postgres > backup.sql

-- Import to RDS
psql -h <rds-endpoint> -U admin -d recenterhub < backup.sql

-- Verify data integrity
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM user_profiles;
```

### Phase 4: Frontend Migration (Week 5)

#### 1. Update Frontend Code

```bash
# Install AWS Amplify
npm install aws-amplify @aws-amplify/ui-react

# Update configuration
```

```javascript
// src/aws-exports.js
const awsconfig = {
  Auth: {
    region: 'us-east-1',
    userPoolId: '<user-pool-id>',
    userPoolWebClientId: '<app-client-id>',
    mandatorySignIn: true,
    authenticationFlowType: 'USER_SRP_AUTH'
  },
  API: {
    endpoints: [
      {
        name: 'RecenterHubAPI',
        endpoint: '<api-gateway-url>',
        region: 'us-east-1'
      }
    ]
  },
  Storage: {
    AWSS3: {
      bucket: 'recenterhub-uploads',
      region: 'us-east-1'
    }
  }
};

export default awsconfig;
```

```javascript
// src/index.tsx
import { Amplify } from 'aws-amplify';
import awsconfig from './aws-exports';

Amplify.configure(awsconfig);
```

#### 2. Deploy Frontend to S3 + CloudFront

```bash
# Build production app
npm run build

# Sync to S3
aws s3 sync dist/ s3://recenterhub-frontend/

# Create CloudFront distribution
aws cloudfront create-distribution --distribution-config file://cloudfront-config.json

# Configure custom domain with Route 53 and ACM certificate
```

### Phase 5: Testing & Validation (Week 6)

```bash
# Run integration tests
npm run test:integration

# Load testing
artillery run load-test.yml

# Security scanning
npm audit
aws inspector2 create-scan

# HIPAA compliance check
aws config get-compliance-summary
```

---

## HIPAA Compliance & BAA

### Required Configurations for HIPAA

#### 1. Encryption

```bash
# Enable encryption at rest for all services
# RDS: --storage-encrypted
# S3: Server-side encryption with KMS
# Lambda: Environment variables encrypted with KMS
# Cognito: User data encrypted

# Enable encryption in transit
# All API Gateway endpoints use HTTPS only
# CloudFront requires HTTPS
# Database connections use SSL/TLS
```

#### 2. Access Controls

```json
// IAM Policy Example - Least Privilege
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "rds:DescribeDBInstances",
        "rds:Connect"
      ],
      "Resource": "arn:aws:rds:us-east-1:*:db:recenterhub-db"
    }
  ]
}
```

#### 3. Audit Logging

```bash
# Enable CloudTrail
aws cloudtrail create-trail \
  --name recenterhub-audit \
  --s3-bucket-name recenterhub-audit-logs \
  --is-multi-region-trail \
  --enable-log-file-validation

# Enable RDS audit logging
aws rds modify-db-instance \
  --db-instance-identifier recenterhub-db \
  --cloudwatch-logs-export-configuration '{"LogTypesToEnable":["postgresql"]}'

# Enable S3 access logging
aws s3api put-bucket-logging \
  --bucket recenterhub-uploads \
  --bucket-logging-status file://logging-config.json
```

#### 4. Backup & Disaster Recovery

```bash
# Configure automated RDS backups (30 days retention)
# Enable point-in-time recovery
# Cross-region backup replication
# S3 versioning and lifecycle policies
```

### BAA Acceptance Checklist

- [ ] AWS BAA accepted through AWS Artifact
- [ ] All services are HIPAA-eligible
- [ ] Encryption at rest enabled (KMS)
- [ ] Encryption in transit enabled (TLS 1.2+)
- [ ] CloudTrail logging enabled
- [ ] Access controls configured (IAM, Security Groups)
- [ ] MFA enabled for all IAM users
- [ ] Automated backups configured
- [ ] Incident response plan documented
- [ ] Security monitoring enabled (CloudWatch, GuardDuty)
- [ ] Penetration testing scheduled
- [ ] Staff HIPAA training completed

---

## Security Implementation

### Multi-Factor Authentication

```javascript
// Enable MFA in Cognito
import { Auth } from 'aws-amplify';

// Set up TOTP
const setupTOTP = async () => {
  const user = await Auth.currentAuthenticatedUser();
  const code = await Auth.setupTOTP(user);
  // Display QR code to user
  return code;
};

// Verify TOTP
const verifyTOTP = async (code) => {
  const user = await Auth.currentAuthenticatedUser();
  await Auth.verifyTotpToken(user, code);
  await Auth.setPreferredMFA(user, 'TOTP');
};
```

### WebAuthn/Biometric (Custom Implementation)

```javascript
// Store WebAuthn credentials in DynamoDB
// Verify signatures with Lambda
// See existing implementation in webauthn.tsx
```

---

## Cost Estimation

### Monthly AWS Costs (Estimated)

| Service | Configuration | Monthly Cost |
|---------|--------------|--------------|
| RDS PostgreSQL (Multi-AZ) | db.t3.medium, 100GB | ~$150 |
| S3 Storage | 100GB, Standard | ~$2.30 |
| S3 Requests | 1M requests | ~$0.40 |
| Lambda | 10M invocations, 512MB | ~$20 |
| API Gateway | 10M requests | ~$35 |
| CloudFront | 1TB data transfer | ~$85 |
| Cognito | 50K MAU | ~$275 |
| CloudWatch | Logs, metrics | ~$10 |
| KMS | 10 keys | ~$10 |
| **Total** | | **~$587/month** |

**Note:** Actual costs will vary based on usage. Enable cost optimization:
- Reserved instances for RDS (up to 60% savings)
- S3 Intelligent-Tiering
- Lambda provisioned concurrency for consistent workloads

---

## Monitoring & Maintenance

### CloudWatch Dashboards

```bash
# Create dashboard
aws cloudwatch put-dashboard \
  --dashboard-name RecenterHub \
  --dashboard-body file://dashboard-config.json
```

### Alarms

```bash
# RDS CPU alarm
aws cloudwatch put-metric-alarm \
  --alarm-name rds-cpu-high \
  --alarm-description "RDS CPU > 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/RDS \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold

# Lambda errors alarm
# API Gateway 5xx errors alarm
# S3 4xx errors alarm
```

### Security Monitoring

```bash
# Enable GuardDuty
aws guardduty create-detector --enable

# Enable Security Hub
aws securityhub enable-security-hub

# Configure AWS Config rules
aws configservice put-config-rule --config-rule file://config-rules.json
```

---

## Migration Timeline

| Week | Phase | Tasks |
|------|-------|-------|
| 1 | Infrastructure | VPC, RDS, S3, KMS setup |
| 2 | Authentication | Cognito setup, user migration |
| 3-4 | Backend | Lambda functions, API Gateway |
| 5 | Frontend | Deploy to S3/CloudFront |
| 6 | Testing | Integration, load, security tests |
| 7 | Go-Live | DNS cutover, monitoring |

---

## Rollback Plan

1. Keep Supabase infrastructure running for 30 days post-migration
2. Maintain database replication between RDS and Supabase
3. Document rollback procedures
4. Test rollback in staging environment

---

## Support & Resources

- **AWS Support**: Enterprise support recommended for production HIPAA workloads
- **AWS Architecture Center**: https://aws.amazon.com/architecture/
- **HIPAA on AWS**: https://aws.amazon.com/compliance/hipaa-compliance/
- **AWS Well-Architected**: https://aws.amazon.com/architecture/well-architected/

---

## Conclusion

Migrating to AWS with BAA provides RecenterHub with enterprise-grade security, HIPAA compliance, and scalability. The estimated 7-week migration timeline ensures thorough testing and validation while minimizing disruption to users.

**Next Steps:**
1. Sign BAA with AWS through AWS Artifact
2. Set up AWS Organization and accounts
3. Begin Phase 1 infrastructure deployment
4. Schedule regular compliance reviews

For questions or assistance, contact AWS support or an AWS Solutions Architect specializing in healthcare workloads.

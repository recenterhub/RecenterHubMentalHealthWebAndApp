import { Amplify } from "aws-amplify";

// All values come from environment variables set in your deployment platform.
// For local development: create a .env.local file with these variables.
const awsRegion = import.meta.env.VITE_AWS_REGION || "eu-west-1";
const userPoolId = import.meta.env.VITE_AWS_USER_POOL_ID || "";
const userPoolClientId = import.meta.env.VITE_AWS_USER_POOL_WEB_CLIENT_ID || "";
const identityPoolId = import.meta.env.VITE_AWS_IDENTITY_POOL_ID || "";
const s3Bucket = import.meta.env.VITE_AWS_S3_BUCKET || "";
const s3Region = import.meta.env.VITE_AWS_S3_REGION || awsRegion;
const apiGatewayEndpoint = import.meta.env.VITE_AWS_API_GATEWAY_URL || "";
const cloudFrontDomain = import.meta.env.VITE_AWS_CLOUDFRONT_DOMAIN || "";

export const AWS_REGION = awsRegion;
export const S3_BUCKET = s3Bucket;
export const S3_REGION = s3Region;
export const API_GATEWAY_URL = apiGatewayEndpoint;
export const CLOUDFRONT_DOMAIN = cloudFrontDomain;

// Returns true when the minimum required variables are set
export function isAWSConfigured(): boolean {
  return Boolean(userPoolId && userPoolClientId);
}

export function isS3Configured(): boolean {
  return Boolean(s3Bucket);
}

export function isAPIConfigured(): boolean {
  return Boolean(apiGatewayEndpoint);
}

// Amplify v6 configuration object
const amplifyConfig = {
  Auth: {
    Cognito: {
      userPoolId,
      userPoolClientId,
      identityPoolId,
      loginWith: {
        email: true,
        phone: false,
        username: false,
      },
      signUpVerificationMethod: "code" as const,
      userAttributes: {
        email: { required: true },
        name: { required: true },
      },
      passwordFormat: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireNumbers: true,
        requireSpecialCharacters: true,
      },
    },
  },
  Storage: {
    S3: {
      bucket: s3Bucket,
      region: s3Region,
    },
  },
  API: {
    REST: {
      RecenterHubAPI: {
        endpoint: apiGatewayEndpoint,
        region: awsRegion,
      },
    },
  },
};

// Only configure Amplify when credentials are present
if (isAWSConfigured()) {
  try {
    Amplify.configure(amplifyConfig);
  } catch (e) {
    console.warn("AWS Amplify configuration error:", e);
  }
}

export default amplifyConfig;

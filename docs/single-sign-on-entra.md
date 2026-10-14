# Microsoft Entra ID single sign-on setup

This guide walks through configuring single sign-on with Microsoft Entra ID (formerly Azure Active Directory).

## Prerequisites

- Microsoft Entra ID tenant with administrative access
- OfficeSlot account with single sign-on enabled

## Step 1: Create Enterprise Application

1. Sign in to the [Microsoft Entra admin center](https://entra.microsoft.com)
2. Navigate to **Identity > Applications > Enterprise applications**
3. Click **New application**
4. Click **Create your own application**
5. Enter "OfficeSlot" as the application name
6. Select **Integrate any other application you don't find in the gallery (Non-gallery)**
7. Click **Create**

## Step 2: Configure single sign-on

1. In your OfficeSlot enterprise application, select **Single sign-on** from the left menu
2. Select **SAML** as the single sign-on method (Microsoft's own label)
3. In section 1 (Basic SAML Configuration), click **Edit**:
   - **Identifier (Entity ID)**: `https://officeslot.example/api/sso/saml/metadata`
   - **Reply URL (Assertion Consumer Service URL)**: `https://officeslot.example/api/sso/saml/acs`
4. Click **Save**

## Step 3: Collect Identity Provider Information

1. In section 3 (SAML Certificates), download the **Certificate (Base64)**
2. In section 4 (Set up OfficeSlot), copy the following values:
   - **Login URL**
   - **Microsoft Entra Identifier**

## Step 4: Configure OfficeSlot

1. Sign in to OfficeSlot as an administrator
2. Navigate to **Admin > Single sign-on settings**
3. Enter the following values:
   - **Identity provider entity identifier**: Paste the Microsoft Entra Identifier
   - **Single sign-on URL**: Paste the Login URL
   - **Certificate**: Open the downloaded certificate file and paste its contents
4. Optionally, check **Enforce single sign-on for all users** to require single sign-on for your domain
5. Click **Save Settings**

## Step 5: Assign Users

1. Return to the Microsoft Entra admin center
2. In your OfficeSlot enterprise application, select **Users and groups**
3. Click **Add user/group**
4. Select the users or groups who should have access
5. Click **Assign**

## Testing

1. Open an incognito/private browser window
2. Navigate to your OfficeSlot login page
3. Enter your work email address
4. You should be redirected to Microsoft for authentication
5. After successful authentication, you should be signed in to OfficeSlot

## Troubleshooting

- Ensure the certificate is properly formatted with BEGIN and END markers
- Verify that the Reply URL matches exactly (including trailing slash)
- Check that users are assigned to the application in Entra ID
- Review the single sign-on assertion in browser developer tools for debugging

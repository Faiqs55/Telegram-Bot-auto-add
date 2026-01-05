# Telegram User Addition Script

A Node.js script to add users to Telegram groups programmatically using the Telegram MTProto API.

## Features

- ✅ Add users to groups by username or phone number
- ✅ Interactive CLI interface
- ✅ Session persistence (no need to login every time)
- ✅ Comprehensive error handling
- ✅ Support for 2FA authentication
- ✅ List all your groups and select which one to use

## Prerequisites

- Node.js (v14 or higher)
- A Telegram account
- Telegram API credentials (API_ID and API_HASH)

## Setup

### 1. Get Telegram API Credentials

1. Visit https://my.telegram.org/apps
2. Log in with your phone number
3. Click on "API development tools"
4. Create a new application (if you haven't already)
5. Copy your `API_ID` and `API_HASH`

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your credentials:
   ```env
   API_ID=your_api_id_here
   API_HASH=your_api_hash_here
   PHONE_NUMBER=+1234567890
   ```

## Usage

Run the script:

```bash
npm start
```

Or directly:

```bash
node addUserToGroup.js
```

### First Run

On your first run, you'll need to:
1. Enter the verification code sent to your Telegram app
2. Enter your 2FA password (if enabled)
3. The script will save your session for future use

### Adding Users

1. The script will display all your groups
2. Select the group by entering its number
3. Enter the user to add:
   - By username: `@username` or `username`
   - By phone: `+1234567890`
4. The script will attempt to add the user

## Important Notes

### Limitations

- **Admin Rights Required**: You must be an admin in the group to add users
- **Privacy Settings**: Users with strict privacy settings cannot be added
- **Rate Limits**: Telegram has rate limits. Don't add too many users too quickly
- **User Account**: This uses your user account, not a bot account

### Common Errors

| Error | Meaning | Solution |
|-------|---------|----------|
| `CHAT_ADMIN_REQUIRED` | You're not an admin | Get admin rights in the group |
| `USER_PRIVACY_RESTRICTED` | User's privacy settings | Ask user to change settings |
| `USER_NOT_MUTUAL_CONTACT` | Not mutual contacts | Add each other as contacts first |
| `USER_ALREADY_PARTICIPANT` | User is already in group | Nothing to do |
| `FLOOD_WAIT` | Rate limit exceeded | Wait before trying again |
| `USER_CHANNELS_TOO_MUCH` | User joined too many groups | User needs to leave some groups |

### Best Practices

1. **Don't spam**: Respect Telegram's rate limits
2. **Get consent**: Only add users who want to be added
3. **Test first**: Try with one user before bulk operations
4. **Save session**: Keep your session string safe for future use

## Troubleshooting

### "Could not find user"

- Make sure the username is correct (with or without @)
- For phone numbers, include the country code (+)
- The user must be in your contacts or have a public username

### "Missing credentials"

- Check that your `.env` file exists
- Verify all three variables are set: `API_ID`, `API_HASH`, `PHONE_NUMBER`
- Make sure there are no extra spaces or quotes

### Session Issues

If you need to reset your session:
1. Delete any `.session` files in the directory
2. Run the script again and re-authenticate

## Security

- Never share your `API_ID`, `API_HASH`, or session files
- Add `.env` and `*.session` to `.gitignore` (already done)
- Don't commit sensitive data to version control

## License

ISC

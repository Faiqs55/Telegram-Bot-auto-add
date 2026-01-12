require("dotenv").config();
const { TelegramClient } = require("telegram");
const { StringSession } = require("telegram/sessions");
const input = require("input");

// Load credentials from .env file
const apiId = parseInt(process.env.API_ID);
const apiHash = process.env.API_HASH;
const phoneNumber = process.env.PHONE_NUMBER;

// Session string - will be saved after first login
const stringSession = new StringSession("");

/**
 * Initialize and authenticate the Telegram client
 */
async function initializeClient() {
  console.log("Initializing Telegram client...\n");

  const client = new TelegramClient(stringSession, apiId, apiHash, {
    connectionRetries: 5,
  });

  await client.start({
    phoneNumber: async () => phoneNumber,
    password: async () =>
      await input.text("Please enter your 2FA password (if enabled): "),
    phoneCode: async () =>
      await input.text("Please enter the code you received: "),
    onError: (err) => console.error("Error:", err),
  });

  console.log("Successfully connected to Telegram!\n");

  // Save session for future use
  const session = client.session.save();
  if (session) {
    console.log("Session string (save this for future use):");
    console.log(session);
    console.log("\n");
  }

  return client;
}

/**
 * Get all groups/channels the user is part of
 */
async function getGroups(client) {
  const dialogs = await client.getDialogs({ limit: 100 });

  const groups = dialogs.filter((dialog) => dialog.isGroup || dialog.isChannel);

  return groups;
}

/**
 * Display available groups and let user select one
 */
async function selectGroup(client) {
  console.log("Fetching your groups...\n");

  const groups = await getGroups(client);

  if (groups.length === 0) {
    console.log(
      "No groups found. Make sure you are a member of at least one group."
    );
    return null;
  }

  console.log("Available groups:");
  groups.forEach((group, index) => {
    console.log(`${index + 1}. ${group.title} (ID: ${group.id})`);
  });
  console.log("");

  const selection = await input.text("Enter the number of the group: ");
  const selectedIndex = parseInt(selection) - 1;

  if (selectedIndex < 0 || selectedIndex >= groups.length) {
    console.log("Invalid selection.");
    return null;
  }

  return groups[selectedIndex];
}

/**
 * Add a user to the selected group
 */
async function addUserToGroup(client, group, userIdentifier) {
  try {
    console.log(
      `\nAdding user "${userIdentifier}" to group "${group.title}"...\n`
    );

    // Resolve the user
    let user;
    try {
      user = await client.getEntity(userIdentifier);
    } catch (error) {
      console.log(
        "Could not find user. Make sure the username or phone number is correct."
      );
      console.log('   - For username: use format "@username" or "username"');
      console.log('   - For phone: use format "+1234567890"');
      return false;
    }

    // Add user to group
    await client.invoke(
      new (require("telegram/tl").Api.channels.InviteToChannel)({
        channel: group.inputEntity,
        users: [user],
      })
    );

    console.log(
      `Successfully added ${user.firstName || userIdentifier} to ${
        group.title
      }!`
    );
    return true;
  } catch (error) {
    console.error("Error adding user to group:");

    if (error.message.includes("USER_PRIVACY_RESTRICTED")) {
      console.log(
        "   → User privacy settings prevent them from being added to groups."
      );
    } else if (error.message.includes("USER_NOT_MUTUAL_CONTACT")) {
      console.log("   → You need to be mutual contacts with this user.");
    } else if (error.message.includes("USER_CHANNELS_TOO_MUCH")) {
      console.log("   → User has joined too many channels/groups.");
    } else if (error.message.includes("CHAT_ADMIN_REQUIRED")) {
      console.log("   → You need admin privileges in this group to add users.");
    } else if (error.message.includes("USER_ALREADY_PARTICIPANT")) {
      console.log("   → User is already a member of this group.");
    } else if (error.message.includes("FLOOD_WAIT")) {
      const waitTime = error.message.match(/\d+/);
      console.log(
        `   → Rate limit exceeded. Please wait ${
          waitTime ? waitTime[0] : "some"
        } seconds.`
      );
    } else {
      console.log(`   → ${error.message}`);
    }

    return false;
  }
}

/**
 * Main function
 */
async function main() {
  console.log("═══════════════════════════════════════════════");
  console.log("   Telegram User Addition Script");
  console.log("═══════════════════════════════════════════════\n");

  // Validate environment variables
  if (!apiId || !apiHash || !phoneNumber) {
    console.error("Missing credentials! Please create a .env file with:");
    console.error("   - API_ID");
    console.error("   - API_HASH");
    console.error("   - PHONE_NUMBER");
    console.error(
      "\nGet your API credentials from: https://my.telegram.org/apps"
    );
    process.exit(1);
  }

  let client;

  try {
    // Initialize client
    client = await initializeClient();

    // Select group
    const group = await selectGroup(client);
    if (!group) {
      await client.disconnect();
      return;
    }

    // Get user to add
    console.log("\nEnter the user to add:");
    const userIdentifier = await input.text(
      "Username (e.g., @username) or phone number (e.g., +1234567890): "
    );

    if (!userIdentifier.trim()) {
      console.log("User identifier cannot be empty.");
      await client.disconnect();
      return;
    }

    // Add user to group
    await addUserToGroup(client, group, userIdentifier.trim());

    // Ask if user wants to add more users
    const addMore = await input.text("\nAdd another user? (y/n): ");
    if (addMore.toLowerCase() === "y") {
      const anotherUser = await input.text("Username or phone number: ");
      if (anotherUser.trim()) {
        await addUserToGroup(client, group, anotherUser.trim());
      }
    }
  } catch (error) {
    console.error("\nAn error occurred:", error.message);
  } finally {
    if (client) {
      await client.disconnect();
      console.log("\nDisconnected from Telegram.");
    }
  }
}

// Run the script
main().catch(console.error);

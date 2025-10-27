import Link from "next/link";

export const metadata = {
  title: "Guide | WasteRecycling",
  description: "Explanation of features and how to use the WasteRecycling dApp",
};

export default function GuidePage() {
  const styles = {
    container: {
      minHeight: "100vh",
      padding: "40px 24px",
    },
    innerContainer: {
      maxWidth: "900px",
      margin: "0 auto",
    },
    header: {
      textAlign: "center" as const,
      marginBottom: "40px",
    },
    title: {
      fontSize: "42px",
      fontWeight: "800",
      color: "white",
      marginBottom: "12px",
      textShadow: "0 2px 10px rgba(0,0,0,0.2)",
    },
    subtitle: {
      fontSize: "18px",
      color: "rgba(255,255,255,0.9)",
      fontWeight: "500",
    },
    backLink: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      padding: "12px 24px",
      background: "rgba(255,255,255,0.95)",
      color: "#667eea",
      textDecoration: "none",
      borderRadius: "8px",
      fontWeight: "600",
      fontSize: "14px",
      marginBottom: "32px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      transition: "all 0.3s ease",
    },
    card: {
      background: "rgba(255,255,255,0.95)",
      borderRadius: "16px",
      padding: "32px",
      marginBottom: "24px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
      backdropFilter: "blur(10px)",
    },
    sectionTitle: {
      fontSize: "26px",
      fontWeight: "700",
      color: "#2d3748",
      marginBottom: "20px",
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    subsectionTitle: {
      fontSize: "20px",
      fontWeight: "600",
      color: "#4a5568",
      marginTop: "28px",
      marginBottom: "14px",
      paddingBottom: "8px",
      borderBottom: "2px solid #e2e8f0",
    },
    list: {
      listStyle: "none",
      padding: 0,
      margin: "16px 0",
    },
    listItem: {
      padding: "10px 0",
      paddingLeft: "24px",
      position: "relative" as const,
      lineHeight: "1.6",
      color: "#2d3748",
    },
    bullet: {
      position: "absolute" as const,
      left: 0,
      color: "#667eea",
      fontWeight: "bold",
    },
    paragraph: {
      lineHeight: "1.7",
      color: "#4a5568",
      marginBottom: "12px",
      padding: "12px",
      background: "#f7fafc",
      borderRadius: "8px",
      borderLeft: "4px solid #667eea",
    },
    bold: {
      fontWeight: "600",
      color: "#2d3748",
    },
    icon: {
      fontSize: "28px",
    },
    overview: {
      background: "linear-gradient(135deg, #667eea15, #764ba215)",
      padding: "20px",
      borderRadius: "12px",
      marginBottom: "20px",
    },
    overviewList: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "12px",
      listStyle: "none",
      padding: 0,
      margin: 0,
    },
    overviewItem: {
      padding: "12px",
      background: "white",
      borderRadius: "8px",
      fontWeight: "600",
      color: "#667eea",
      textAlign: "center" as const,
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.innerContainer}>
        <header style={styles.header}>
          <h1 style={styles.title}>📖 User Guide</h1>
          <p style={styles.subtitle}>Complete guide to using the Waste Recycling dApp</p>
        </header>

        <Link href="/" style={styles.backLink}>
          ← Back to Application
        </Link>

        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.icon}>🎯</span>
            Overview
          </h2>
          <p style={{ lineHeight: "1.7", color: "#4a5568", marginBottom: "20px" }}>
            Welcome to the Waste Recycling dApp! This application uses FHEVM (Fully Homomorphic Encryption Virtual Machine) 
            to protect your recycling data while enabling transparent verification. Below you'll find detailed explanations 
            of all features and how to use them.
          </p>
          <div style={styles.overview}>
            <ul style={styles.overviewList}>
              <li style={styles.overviewItem}>📝 Submit Record</li>
              <li style={styles.overviewItem}>🏆 Your Points</li>
              <li style={styles.overviewItem}>👨‍💼 Admin Panel</li>
              <li style={styles.overviewItem}>📊 Leaderboard</li>
            </ul>
          </div>
        </div>

        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.icon}>📝</span>
            Submit Recycling Record
          </h2>
          <ul style={styles.list}>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Category:</span> Numeric identifier for the type of waste material you're recycling.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Timestamp:</span> Unix timestamp in seconds. The system defaults to the current time.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Proof CID:</span> Off-chain evidence reference, typically an IPFS content identifier linking to proof of your recycling activity.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Weight (kg):</span> Numeric weight value of the recycled material, used to calculate your encrypted points.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Type Factor:</span> Multiplier applied to the weight based on material type (e.g., aluminum might have a higher factor than paper).
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Submit Button:</span> Encrypts all inputs locally using FHEVM before sending to the smart contract's <code>submitRecord</code> function.
            </li>
          </ul>
          <div style={styles.paragraph}>
            <strong>Requirements:</strong> Your wallet must be connected to a supported network (e.g., Sepolia testnet with chainId 11155111). 
            The contract address must be available and FHEVM must be initialized before submission.
          </div>
          <div style={styles.paragraph}>
            <strong>Status Feedback:</strong> Watch the status line below the submit button for real-time feedback, including transaction hashes and error messages.
          </div>
        </div>

        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.icon}>🏆</span>
            Your Total Points
          </h2>
          <ul style={styles.list}>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Encrypted Handle:</span> A cryptographic reference to your total points stored on-chain. This handle is visible to anyone but reveals no information about the actual value.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Decrypted Value:</span> The clear, human-readable value of your points, visible only after you decrypt them using your private key.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Decrypt Button:</span> Initiates an owner-only FHEVM decryption flow that uses your wallet signature to reveal your points. Only you can decrypt your data.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Refresh Button:</span> Fetches the latest encrypted handle from the blockchain to ensure you're viewing up-to-date information.
            </li>
          </ul>
          <div style={styles.paragraph}>
            <strong>Privacy Note:</strong> Your points remain encrypted on-chain. Decryption happens locally in your browser, 
            and only you (as the data owner) can view the actual values.
          </div>
          <div style={styles.paragraph}>
            <strong>Requirements:</strong> Decryption requires you to be the data owner with FHEVM initialized. 
            Refreshing only needs a read-only provider connection and valid contract address.
          </div>
        </div>

        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.icon}>👨‍💼</span>
            Admin Panel
          </h2>
          <ul style={styles.list}>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Contract Address:</span> Displays the deployed smart contract address for the current network.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Record ID:</span> Enter the numeric identifier of a submitted recycling record that needs approval.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Approve Button:</span> Calls the <code>approveRecord</code> function to add the record's encrypted score to the user's encrypted total. This operation happens entirely in encrypted form.
            </li>
          </ul>
          <div style={styles.paragraph}>
            <strong>Admin Access:</strong> This panel is restricted to the contract administrator (typically the deployer). 
            If you're not the admin, the approve function will fail with an authorization error.
          </div>
          <div style={styles.paragraph}>
            <strong>Use Case:</strong> Admins verify the authenticity of submitted records (via the Proof CID) before approving 
            them, ensuring only legitimate recycling activities earn points.
          </div>
        </div>

        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.icon}>📊</span>
            Leaderboard
          </h2>
          <ul style={styles.list}>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              <span style={styles.bold}>Fetch Top Users:</span> Queries the blockchain for owners of a sample set of record IDs 
              (currently [1,2,3,4,5]) and displays their wallet addresses.
            </li>
          </ul>
        </div>

        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.icon}>⚙️</span>
            Technical Details
          </h2>
          
          <h3 style={styles.subsectionTitle}>Button States & Readiness</h3>
          <ul style={styles.list}>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              Buttons automatically enable/disable based on system readiness (wallet connection, correct chain, FHEVM initialization, contract availability).
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              If the contract isn't deployed on your current network, addresses will show "-" and all contract interactions will be disabled.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              On Sepolia testnet (chainId 11155111), the contract address is automatically mapped if you've deployed and regenerated the ABI files.
            </li>
          </ul>

          <h3 style={styles.subsectionTitle}>Security Considerations</h3>
          <ul style={styles.list}>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              All sensitive data is encrypted locally before leaving your browser.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              Your private keys never leave your wallet.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              Decryption signatures are time-limited and address-specific for security.
            </li>
            <li style={styles.listItem}>
              <span style={styles.bullet}>▸</span>
              On-chain data remains encrypted; only you can decrypt your points.
            </li>
          </ul>

          <h3 style={styles.subsectionTitle}>Getting Help</h3>
          <div style={styles.paragraph}>
            If you encounter issues, check that:
            <ul style={{ marginTop: "8px", paddingLeft: "20px" }}>
              <li>Your wallet is connected and unlocked</li>
              <li>You're on the correct network (Sepolia recommended)</li>
              <li>The FHEVM status shows "initialized" or "ready"</li>
              <li>You have sufficient ETH for gas fees</li>
            </ul>
          </div>
        </div>

        <div style={{ textAlign: "center" as const, marginTop: "40px" }}>
          <Link href="/" style={styles.backLink}>
            ← Return to Application
          </Link>
        </div>
      </div>
    </div>
  );
}



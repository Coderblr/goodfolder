import { Shield, TrendingUp, FileText } from "lucide-react";
import { styles } from "../styles/AppStyles";
import "./WelcomeView.css";

export default function WelcomePage({ onNavigate }) {
    return (
        <div style={styles.welcomeContainer}>
            <nav style={styles.navbar}>
                <div style={styles.navBrand}>
                    <div style={styles.logoCircle}>SBI</div>
                    <span style={styles.brandText}>State Bank of India</span>
                </div>
                <div style={styles.navLinks}>
                    <button onClick={() => onNavigate("login")} style={styles.navBtn}>
                        Sign In
                    </button>
                    <button onClick={() => onNavigate("register")} style={styles.navBtnPrimary}>
                        Get Started
                    </button>
                </div>
            </nav>

            <div style={styles.heroSection}>
                <div style={styles.heroContent}>
                    <div style={styles.heroTag}>AUTOMATED TEST DATA PLATFORM</div>
                    <h1 style={styles.heroTitle}>
                        Advanced Banking<br />Test Data Creation
                    </h1>
                    <p style={styles.heroSubtitle}>
                        Streamline your testing workflow with automated CIF, CCOD, and deposit account generation
                    </p>
                    <div style={styles.heroButtons}>
                        <button onClick={() => onNavigate("login")} style={styles.heroPrimaryBtn}>
                            Get Started
                            <span style={styles.btnArrow}>→</span>
                        </button>
                        <button onClick={() => onNavigate("register")} style={styles.heroSecondaryBtn}>
                            Learn More
                        </button>
                    </div>
                </div>

                <div style={styles.featuresGrid}>
                    <div style={styles.featureCard}>
                        <Shield size={32} color="#003478" />
                        <h3>Secure & Reliable</h3>
                        <p>Enterprise-grade security for your test data</p>
                    </div>
                    <div style={styles.featureCard}>
                        <TrendingUp size={32} color="#003478" />
                        <h3>High Performance</h3>
                        <p>Generate test data at scale efficiently</p>
                    </div>
                    <div style={styles.featureCard}>
                        <FileText size={32} color="#003478" />
                        <h3>Complete Records</h3>
                        <p>Full CIF and account data creation</p>
                    </div>
                </div>
            </div>

            <footer style={styles.footer}>
                <p>© 2025 State Bank of India. All rights reserved.</p>
            </footer>
        </div>
    );
}

using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Kanaf Sweets & Bakers POS")]
[assembly: AssemblyProduct("Kanaf POS")]
[assembly: AssemblyVersion("2.0.0.0")]
[assembly: AssemblyFileVersion("2.0.0.0")]

namespace KanafPOSDesktop
{
    public class KanafConfig
    {
        public string serverUrl = "http://localhost:5055";
        public string defaultStation = "login";
        public bool autoStartHub = true;
        public bool kioskPrinting = true;

        public static KanafConfig Load()
        {
            KanafConfig cfg = new KanafConfig();
            string path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "kanaf-pos-config.json");
            if (!File.Exists(path)) return cfg;
            try
            {
                string json = File.ReadAllText(path, Encoding.UTF8);
                cfg.serverUrl = ExtractString(json, "serverUrl", cfg.serverUrl);
                cfg.defaultStation = ExtractString(json, "defaultStation", cfg.defaultStation);
                cfg.autoStartHub = ExtractBool(json, "autoStartHub", cfg.autoStartHub);
                cfg.kioskPrinting = ExtractBool(json, "kioskPrinting", cfg.kioskPrinting);
            }
            catch { }
            return cfg;
        }

        private static string ExtractString(string json, string key, string def)
        {
            Match m = Regex.Match(json, "\"" + key + "\"\\s*:\\s*\"([^\"]*)\"", RegexOptions.IgnoreCase);
            return m.Success && !string.IsNullOrWhiteSpace(m.Groups[1].Value) ? m.Groups[1].Value : def;
        }

        private static bool ExtractBool(string json, string key, bool def)
        {
            Match m = Regex.Match(json, "\"" + key + "\"\\s*:\\s*(true|false)", RegexOptions.IgnoreCase);
            return m.Success ? m.Groups[1].Value.ToLower() == "true" : def;
        }
    }

    public class SplashForm : Form
    {
        public Label lblStatus;

        public SplashForm()
        {
            this.FormBorderStyle = FormBorderStyle.None;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.Size = new Size(440, 210);
            this.BackColor = Color.FromArgb(68, 1, 18); // Kanaf Deep Burgundy
            this.TopMost = true;

            this.Paint += (s, e) => {
                using (Pen p = new Pen(Color.FromArgb(232, 207, 175), 2F))
                    e.Graphics.DrawRectangle(p, 1, 1, this.Width - 3, this.Height - 3);
            };

            PictureBox pic = new PictureBox();
            pic.Size = new Size(76, 76);
            pic.Location = new Point(28, 36);
            pic.SizeMode = PictureBoxSizeMode.Zoom;
            pic.BackColor = Color.Transparent;
            try
            {
                string logo = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "assets", "kanaf-logo.png");
                if (File.Exists(logo)) pic.Image = Image.FromFile(logo);
            }
            catch { }
            this.Controls.Add(pic);

            Label lblBrand = new Label();
            lblBrand.Text = "KANAF SWEETS & BAKERS";
            lblBrand.Font = new Font("Segoe UI", 15F, FontStyle.Bold);
            lblBrand.ForeColor = Color.FromArgb(232, 207, 175);
            lblBrand.Location = new Point(120, 42);
            lblBrand.AutoSize = true;
            this.Controls.Add(lblBrand);

            Label lblSub = new Label();
            lblSub.Text = "Point of Sale  •  4-Printer KOT System";
            lblSub.Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);
            lblSub.ForeColor = Color.FromArgb(235, 222, 210);
            lblSub.Location = new Point(122, 74);
            lblSub.AutoSize = true;
            this.Controls.Add(lblSub);

            lblStatus = new Label();
            lblStatus.Text = "Starting Kanaf POS & 4-Printer Hub...";
            lblStatus.Font = new Font("Segoe UI", 9.5F, FontStyle.Bold);
            lblStatus.ForeColor = Color.White;
            lblStatus.Location = new Point(28, 148);
            lblStatus.Size = new Size(384, 24);
            this.Controls.Add(lblStatus);

            ProgressBar pb = new ProgressBar();
            pb.Style = ProgressBarStyle.Marquee;
            pb.MarqueeAnimationSpeed = 28;
            pb.Location = new Point(28, 176);
            pb.Size = new Size(384, 12);
            this.Controls.Add(pb);
        }
    }

    public static class Launcher
    {
        private const int HUB_PORT = 5055;

        [DllImport("user32.dll", CharSet = CharSet.Auto)]
        private static extern IntPtr SendMessage(IntPtr hWnd, int Msg, IntPtr wParam, IntPtr lParam);
        private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
        [DllImport("user32.dll")]
        private static extern bool EnumWindows(EnumWindowsProc enumProc, IntPtr lParam);
        [DllImport("user32.dll", CharSet = CharSet.Auto, SetLastError = true)]
        private static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
        [DllImport("user32.dll")]
        private static extern bool IsWindowVisible(IntPtr hWnd);
        [DllImport("user32.dll")]
        private static extern bool SetForegroundWindow(IntPtr hWnd);
        [DllImport("user32.dll")]
        private static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

        public static bool IsPortListening(string host, int port, int timeoutMs)
        {
            try
            {
                using (TcpClient client = new TcpClient())
                {
                    IAsyncResult ar = client.BeginConnect(host, port, null, null);
                    bool ok = ar.AsyncWaitHandle.WaitOne(timeoutMs);
                    if (!ok) return false;
                    client.EndConnect(ar);
                    return true;
                }
            }
            catch { return false; }
        }

        private static bool EnsureHubRunning(SplashForm splash)
        {
            if (IsPortListening("127.0.0.1", HUB_PORT, 500)) return true;

            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string serverExe = Path.Combine(baseDir, "KanafServer.exe");
            string nodeExe = Path.Combine(baseDir, "node.exe");
            string serverJs = Path.Combine(baseDir, "server.js");

            try
            {
                if (File.Exists(serverExe))
                {
                    ProcessStartInfo psi = new ProcessStartInfo(serverExe, "--minimized");
                    psi.WorkingDirectory = baseDir;
                    Process.Start(psi);
                }
                else if (File.Exists(serverJs))
                {
                    ProcessStartInfo psi = new ProcessStartInfo(File.Exists(nodeExe) ? nodeExe : "node", "\"" + serverJs + "\"");
                    psi.WorkingDirectory = baseDir;
                    psi.UseShellExecute = false;
                    psi.CreateNoWindow = true;
                    psi.WindowStyle = ProcessWindowStyle.Hidden;
                    psi.EnvironmentVariables["PORT"] = HUB_PORT.ToString();
                    Process.Start(psi);
                }
                else
                {
                    return false;
                }
            }
            catch { return false; }

            // Wait up to 12 seconds for hub port 5055
            for (int i = 0; i < 24; i++)
            {
                if (splash != null && !splash.IsDisposed)
                {
                    splash.lblStatus.Text = "Starting Kanaf POS & 4-Printer Hub" + new string('.', (i % 3) + 1);
                    Application.DoEvents();
                }
                Thread.Sleep(450);
                if (IsPortListening("127.0.0.1", HUB_PORT, 350)) return true;
            }
            return IsPortListening("127.0.0.1", HUB_PORT, 500);
        }

        private static string FindBrowser()
        {
            string[] browsers = new string[] {
                @"C:\Program Files\Google\Chrome\Application\chrome.exe",
                @"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
                @"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                @"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Google\Chrome\Application\chrome.exe")
            };
            foreach (string b in browsers)
            {
                if (File.Exists(b)) return b;
            }
            return null;
        }

        private static void ApplyKanafWindowIcon()
        {
            try
            {
                string icoPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "assets", "kanaf.ico");
                Icon appIcon = File.Exists(icoPath) ? new Icon(icoPath) : Icon.ExtractAssociatedIcon(Application.ExecutablePath);
                if (appIcon == null) return;
                IntPtr hIcon = appIcon.Handle;

                for (int attempt = 0; attempt < 8; attempt++)
                {
                    Thread.Sleep(220);
                    bool found = false;
                    EnumWindows((hWnd, lParam) => {
                        if (!IsWindowVisible(hWnd)) return true;
                        StringBuilder sb = new StringBuilder(256);
                        GetWindowText(hWnd, sb, 256);
                        string title = sb.ToString();
                        if (!string.IsNullOrEmpty(title) && (
                            title.IndexOf("Kanaf", StringComparison.OrdinalIgnoreCase) >= 0 ||
                            title.IndexOf("localhost:5055", StringComparison.OrdinalIgnoreCase) >= 0))
                        {
                            SendMessage(hWnd, 0x0080, (IntPtr)0, hIcon);
                            SendMessage(hWnd, 0x0080, (IntPtr)1, hIcon);
                            ShowWindow(hWnd, 3); // Maximize
                            SetForegroundWindow(hWnd);
                            found = true;
                        }
                        return true;
                    }, IntPtr.Zero);
                    if (found && attempt >= 2) break;
                }
            }
            catch { }
        }

        [STAThread]
        public static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            KanafConfig cfg = KanafConfig.Load();
            string stationPath = "/" + (cfg.defaultStation ?? "login").TrimStart('/');
            if (args != null && args.Length > 0 && args[0].StartsWith("/"))
            {
                stationPath = args[0];
            }

            string baseUrl = (cfg.serverUrl ?? "http://localhost:5055").TrimEnd('/');
            string targetUrl = baseUrl + stationPath;

            bool isLocal = baseUrl.IndexOf("localhost", StringComparison.OrdinalIgnoreCase) >= 0 ||
                           baseUrl.IndexOf("127.0.0.1", StringComparison.OrdinalIgnoreCase) >= 0;

            SplashForm splash = null;
            if (isLocal && cfg.autoStartHub && !IsPortListening("127.0.0.1", HUB_PORT, 300))
            {
                splash = new SplashForm();
                splash.Show();
                Application.DoEvents();
                bool ok = EnsureHubRunning(splash);
                splash.Close();
                splash.Dispose();
                if (!ok)
                {
                    MessageBox.Show(
                        "Kanaf Server Hub could not start on Port " + HUB_PORT + ".\nPlease open 'Kanaf Server Hub' from Desktop to view details.",
                        "Kanaf POS",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Warning
                    );
                    return;
                }
            }

            string browser = FindBrowser();
            if (string.IsNullOrEmpty(browser))
            {
                try { Process.Start(targetUrl); } catch { }
                return;
            }

            string profileDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "KanafPOS", "AppProfile");
            try { Directory.CreateDirectory(profileDir); } catch { }

            StringBuilder bArgs = new StringBuilder();
            bArgs.AppendFormat("--app=\"{0}\" ", targetUrl);
            bArgs.AppendFormat("--user-data-dir=\"{0}\" ", profileDir);
            bArgs.Append("--new-window ");
            bArgs.Append("--start-maximized ");
            bArgs.Append("--disable-pinch ");
            bArgs.Append("--overscroll-history-navigation=0 ");
            bArgs.Append("--disable-features=Translate,OptimizationHints ");
            bArgs.Append("--no-first-run --no-default-browser-check ");
            if (cfg.kioskPrinting) bArgs.Append("--kiosk-printing ");

            try
            {
                ProcessStartInfo psi = new ProcessStartInfo(browser, bArgs.ToString());
                psi.UseShellExecute = false;
                Process.Start(psi);
                ApplyKanafWindowIcon();
            }
            catch (Exception ex)
            {
                MessageBox.Show("Failed to open Kanaf POS window: " + ex.Message, "Kanaf POS", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }
}

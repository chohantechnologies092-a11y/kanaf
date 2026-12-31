using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Kanaf Sweets & Bakers - 24/7 Server Hub")]
[assembly: AssemblyProduct("Kanaf POS")]
[assembly: AssemblyVersion("2.0.0.0")]
[assembly: AssemblyFileVersion("2.0.0.0")]

namespace KanafPOSServer
{
    public class ServerForm : Form
    {
        private const int HUB_PORT = 5055;
        private Process serverProcess = null;
        private NotifyIcon trayIcon;
        private ContextMenuStrip trayMenu;
        private System.Windows.Forms.Timer healthTimer;
        private bool isExiting = false;
        private bool autoRestart = true;
        private int offlineStrikes = 0;

        private Panel pnlHeader;
        private PictureBox picLogo;
        private Label lblHeaderTitle;
        private Label lblHeaderSubtitle;

        private Panel pnlStatusCard;
        private Label lblStatusDot;
        private Label lblStatusText;
        private Label lblServerIp;
        private Button btnCopyIp;

        private Panel pnlPrinters;
        private Label lblPrintersStatus;
        private Button btnCheckPrinters;
        private Button btnTestPrinters;

        private Button btnStartServer;
        private Button btnStopServer;
        private Button btnRestartServer;
        private Button btnOpenPOS;
        private Button btnRemoteUpdate;

        private CheckBox chkAutoBoot;
        private Button btnFirewall;
        private TextBox txtLog;

        public ServerForm()
        {
            InitializeComponent();
            SetupTray();

            healthTimer = new System.Windows.Forms.Timer();
            healthTimer.Interval = 3000;
            healthTimer.Tick += (s, e) => CheckServerHealth();
            healthTimer.Start();

            this.Load += (s, e) => {
                CheckServerHealth();
                if (!IsPortListening("127.0.0.1", HUB_PORT, 400))
                {
                    StartNodeServer();
                }
                else
                {
                    LogMessage("Kanaf Hub is already active on Port " + HUB_PORT + ".");
                    RefreshPrinterHealthAsync();
                }
            };
        }

        private void InitializeComponent()
        {
            this.Text = "Kanaf Sweets & Bakers — 24/7 POS & 4-Printer Server Hub";
            this.Size = new Size(760, 680);
            this.StartPosition = FormStartPosition.CenterScreen;
            this.FormBorderStyle = FormBorderStyle.FixedDialog;
            this.MaximizeBox = false;
            this.BackColor = Color.FromArgb(26, 7, 13);
            this.ForeColor = Color.White;
            this.Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);

            try
            {
                string icoPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "assets", "kanaf.ico");
                if (File.Exists(icoPath))
                    this.Icon = new Icon(icoPath);
                else
                    this.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            }
            catch { }

            // Header
            pnlHeader = new Panel();
            pnlHeader.Dock = DockStyle.Top;
            pnlHeader.Height = 86;
            pnlHeader.BackColor = Color.FromArgb(68, 1, 18); // Kanaf Deep Burgundy
            pnlHeader.Paint += (s, e) => {
                using (Pen pen = new Pen(Color.FromArgb(232, 207, 175), 2F))
                    e.Graphics.DrawLine(pen, 0, pnlHeader.Height - 1, pnlHeader.Width, pnlHeader.Height - 1);
            };

            picLogo = new PictureBox();
            picLogo.Location = new Point(16, 11);
            picLogo.Size = new Size(64, 64);
            picLogo.SizeMode = PictureBoxSizeMode.Zoom;
            picLogo.BackColor = Color.Transparent;
            try
            {
                string logoPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "assets", "kanaf-logo.png");
                if (File.Exists(logoPath)) picLogo.Image = Image.FromFile(logoPath);
                else if (this.Icon != null) picLogo.Image = this.Icon.ToBitmap();
            }
            catch { }
            pnlHeader.Controls.Add(picLogo);

            lblHeaderTitle = new Label();
            lblHeaderTitle.Text = "KANAF SWEETS & BAKERS — POS SERVER HUB";
            lblHeaderTitle.Font = new Font("Segoe UI", 14F, FontStyle.Bold);
            lblHeaderTitle.ForeColor = Color.FromArgb(232, 207, 175); // Kanaf Warm Beige
            lblHeaderTitle.Location = new Point(90, 16);
            lblHeaderTitle.AutoSize = true;

            lblHeaderSubtitle = new Label();
            lblHeaderSubtitle.Text = "24/7 Local Database  •  4-Printer KOT Router (Pizza / Burger / Bar / Billing)  •  Standalone v116";
            lblHeaderSubtitle.Font = new Font("Segoe UI", 8.8F, FontStyle.Regular);
            lblHeaderSubtitle.ForeColor = Color.FromArgb(230, 218, 205);
            lblHeaderSubtitle.Location = new Point(92, 48);
            lblHeaderSubtitle.AutoSize = true;

            pnlHeader.Controls.Add(lblHeaderTitle);
            pnlHeader.Controls.Add(lblHeaderSubtitle);
            this.Controls.Add(pnlHeader);

            string lanIp = GetLocalLanIp();
            string lanUrl = "http://" + lanIp + ":" + HUB_PORT;

            // Status Card
            pnlStatusCard = new Panel();
            pnlStatusCard.Location = new Point(18, 98);
            pnlStatusCard.Size = new Size(710, 78);
            pnlStatusCard.BackColor = Color.FromArgb(44, 10, 20);
            pnlStatusCard.Paint += (s, e) => {
                using (Pen pen = new Pen(Color.FromArgb(110, 45, 65), 1F))
                    e.Graphics.DrawRectangle(pen, 0, 0, pnlStatusCard.Width - 1, pnlStatusCard.Height - 1);
            };

            lblStatusDot = new Label();
            lblStatusDot.Text = "●";
            lblStatusDot.Font = new Font("Segoe UI", 18F, FontStyle.Bold);
            lblStatusDot.ForeColor = Color.FromArgb(34, 197, 94);
            lblStatusDot.Location = new Point(14, 12);
            lblStatusDot.AutoSize = true;

            lblStatusText = new Label();
            lblStatusText.Text = "KANAF HUB: STARTING...";
            lblStatusText.Font = new Font("Segoe UI", 12F, FontStyle.Bold);
            lblStatusText.ForeColor = Color.FromArgb(232, 207, 175);
            lblStatusText.Location = new Point(46, 14);
            lblStatusText.AutoSize = true;

            lblServerIp = new Label();
            lblServerIp.Text = "Local: http://localhost:" + HUB_PORT + "   |   LAN: " + lanUrl;
            lblServerIp.Font = new Font("Segoe UI Semibold", 9.2F, FontStyle.Bold);
            lblServerIp.ForeColor = Color.FromArgb(250, 232, 200);
            lblServerIp.Location = new Point(46, 44);
            lblServerIp.AutoSize = true;

            btnCopyIp = CreateStyledButton("Copy LAN URL", 584, 21, 112, 36, Color.FromArgb(90, 20, 40), Color.FromArgb(232, 207, 175));
            btnCopyIp.Click += (s, e) => {
                try {
                    Clipboard.SetText(lanUrl);
                    MessageBox.Show("Copied LAN URL:\n" + lanUrl, "Kanaf Server Hub", MessageBoxButtons.OK, MessageBoxIcon.Information);
                } catch { }
            };

            pnlStatusCard.Controls.Add(lblStatusDot);
            pnlStatusCard.Controls.Add(lblStatusText);
            pnlStatusCard.Controls.Add(lblServerIp);
            pnlStatusCard.Controls.Add(btnCopyIp);
            this.Controls.Add(pnlStatusCard);

            // 4-Printer Status Ribbon
            pnlPrinters = new Panel();
            pnlPrinters.Location = new Point(18, 184);
            pnlPrinters.Size = new Size(710, 52);
            pnlPrinters.BackColor = Color.FromArgb(34, 8, 16);
            pnlPrinters.Paint += (s, e) => {
                using (Pen pen = new Pen(Color.FromArgb(95, 35, 55), 1F))
                    e.Graphics.DrawRectangle(pen, 0, 0, pnlPrinters.Width - 1, pnlPrinters.Height - 1);
            };

            lblPrintersStatus = new Label();
            lblPrintersStatus.Text = "Printers: Billing (USB POS-80)  •  Pizza (.134)  •  Burger (.133)  •  Bar (.135)";
            lblPrintersStatus.Font = new Font("Segoe UI Semibold", 8.5F, FontStyle.Bold);
            lblPrintersStatus.ForeColor = Color.FromArgb(232, 207, 175);
            lblPrintersStatus.Location = new Point(12, 16);
            lblPrintersStatus.Size = new Size(455, 22);

            btnCheckPrinters = CreateStyledButton("Check Printers", 472, 10, 110, 32, Color.FromArgb(68, 1, 18), Color.White);
            btnCheckPrinters.Click += (s, e) => RefreshPrinterHealthAsync();

            btnTestPrinters = CreateStyledButton("Test 4 Printers", 588, 10, 112, 32, Color.FromArgb(22, 101, 52), Color.White);
            btnTestPrinters.Click += (s, e) => TestAllFourPrintersAsync();

            pnlPrinters.Controls.Add(lblPrintersStatus);
            pnlPrinters.Controls.Add(btnCheckPrinters);
            pnlPrinters.Controls.Add(btnTestPrinters);
            this.Controls.Add(pnlPrinters);

            // Action Buttons
            int actionY = 246;
            btnStartServer = CreateStyledButton("Start Hub", 18, actionY, 118, 40, Color.FromArgb(22, 101, 52), Color.White);
            btnStartServer.Click += (s, e) => { autoRestart = true; StartNodeServer(); };

            btnStopServer = CreateStyledButton("Stop Hub", 142, actionY, 118, 40, Color.FromArgb(127, 29, 29), Color.White);
            btnStopServer.Click += (s, e) => StopNodeServer();

            btnRestartServer = CreateStyledButton("Restart Hub", 266, actionY, 126, 40, Color.FromArgb(68, 1, 18), Color.FromArgb(232, 207, 175));
            btnRestartServer.Click += (s, e) => RestartNodeServer();

            btnOpenPOS = CreateStyledButton("Open Kanaf POS", 398, actionY, 152, 40, Color.FromArgb(145, 24, 52), Color.White);
            btnOpenPOS.Click += (s, e) => LaunchKanafPos();

            btnRemoteUpdate = CreateStyledButton("Check Updates", 556, actionY, 172, 40, Color.FromArgb(140, 95, 20), Color.White);
            btnRemoteUpdate.Click += (s, e) => CheckAndApplyRemoteUpdate();

            this.Controls.Add(btnStartServer);
            this.Controls.Add(btnStopServer);
            this.Controls.Add(btnRestartServer);
            this.Controls.Add(btnOpenPOS);
            this.Controls.Add(btnRemoteUpdate);

            // Options Row
            int optY = 296;
            chkAutoBoot = new CheckBox();
            chkAutoBoot.Text = "Auto-Start Kanaf Server Hub on Windows Boot (Recommended for 24/7 Printing)";
            chkAutoBoot.Checked = IsAutoStartEnabled();
            chkAutoBoot.Location = new Point(22, optY);
            chkAutoBoot.Size = new Size(540, 24);
            chkAutoBoot.ForeColor = Color.FromArgb(235, 225, 215);
            chkAutoBoot.CheckedChanged += (s, e) => SetAutoStart(chkAutoBoot.Checked);
            this.Controls.Add(chkAutoBoot);

            btnFirewall = CreateStyledButton("Allow Firewall", 584, optY - 4, 144, 28, Color.FromArgb(55, 18, 32), Color.FromArgb(232, 207, 175));
            btnFirewall.Click += (s, e) => ConfigureFirewall();
            this.Controls.Add(btnFirewall);

            // Console Log
            Label lblLog = new Label();
            lblLog.Text = "KANAF SERVER LIVE LOG & 4-PRINTER KOT ACTIVITY:";
            lblLog.Font = new Font("Segoe UI", 8.5F, FontStyle.Bold);
            lblLog.ForeColor = Color.FromArgb(232, 207, 175);
            lblLog.Location = new Point(20, 330);
            lblLog.AutoSize = true;
            this.Controls.Add(lblLog);

            txtLog = new TextBox();
            txtLog.Multiline = true;
            txtLog.ReadOnly = true;
            txtLog.ScrollBars = ScrollBars.Vertical;
            txtLog.Location = new Point(18, 352);
            txtLog.Size = new Size(710, 276);
            txtLog.BackColor = Color.FromArgb(14, 4, 8);
            txtLog.ForeColor = Color.FromArgb(235, 230, 225);
            txtLog.Font = new Font("Consolas", 9F);
            this.Controls.Add(txtLog);

            this.FormClosing += (s, e) => {
                if (!isExiting && e.CloseReason == CloseReason.UserClosing)
                {
                    e.Cancel = true;
                    this.WindowState = FormWindowState.Minimized;
                    this.ShowInTaskbar = false;
                    if (trayIcon != null)
                        trayIcon.ShowBalloonTip(2000, "Kanaf Server Hub", "Kanaf Hub is running in the system tray for 4-printer KOT routing.", ToolTipIcon.Info);
                }
            };
        }

        private Button CreateStyledButton(string text, int x, int y, int w, int h, Color bg, Color fg)
        {
            Button btn = new Button();
            btn.Text = text;
            btn.Location = new Point(x, y);
            btn.Size = new Size(w, h);
            btn.BackColor = bg;
            btn.ForeColor = fg;
            btn.FlatStyle = FlatStyle.Flat;
            btn.FlatAppearance.BorderColor = Color.FromArgb(140, 90, 95);
            btn.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
            btn.Cursor = Cursors.Hand;
            return btn;
        }

        private void SetupTray()
        {
            trayMenu = new ContextMenuStrip();
            trayMenu.BackColor = Color.FromArgb(34, 8, 16);
            trayMenu.ForeColor = Color.White;
            trayMenu.Font = new Font("Segoe UI", 9F);

            trayMenu.Items.Add("Kanaf Hub — Port " + HUB_PORT, null, (s, e) => ShowServerWindow());
            trayMenu.Items.Add(new ToolStripSeparator());
            trayMenu.Items.Add("Open Kanaf POS", null, (s, e) => LaunchKanafPos());
            trayMenu.Items.Add("Open Server Console", null, (s, e) => ShowServerWindow());
            trayMenu.Items.Add("Check Remote Updates", null, (s, e) => CheckAndApplyRemoteUpdate());
            trayMenu.Items.Add("Restart Hub", null, (s, e) => RestartNodeServer());
            trayMenu.Items.Add(new ToolStripSeparator());
            trayMenu.Items.Add("Exit Kanaf Hub", null, (s, e) => ExitFullApplication());

            trayIcon = new NotifyIcon();
            trayIcon.Text = "Kanaf POS Server Hub (Port " + HUB_PORT + ")";
            trayIcon.Icon = this.Icon;
            trayIcon.ContextMenuStrip = trayMenu;
            trayIcon.Visible = true;
            trayIcon.DoubleClick += (s, e) => ShowServerWindow();
        }

        private void LaunchKanafPos()
        {
            try
            {
                string posExe = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "KanafPOS.exe");
                if (File.Exists(posExe))
                {
                    Process.Start(new ProcessStartInfo(posExe) { WorkingDirectory = AppDomain.CurrentDomain.BaseDirectory });
                }
                else
                {
                    Process.Start("http://localhost:" + HUB_PORT + "/login");
                }
            }
            catch (Exception ex)
            {
                LogMessage("Could not launch Kanaf POS: " + ex.Message);
            }
        }

        public void ShowServerWindow()
        {
            this.Opacity = 1;
            this.ShowInTaskbar = true;
            this.Show();
            this.WindowState = FormWindowState.Normal;
            this.BringToFront();
            this.Activate();
        }

        public void LogMessage(string msg)
        {
            try
            {
                if (!this.IsHandleCreated || this.IsDisposed || txtLog == null || txtLog.IsDisposed) return;
                if (txtLog.InvokeRequired)
                {
                    txtLog.BeginInvoke(new Action<string>(LogMessage), msg);
                    return;
                }
                txtLog.AppendText("[" + DateTime.Now.ToString("HH:mm:ss") + "] " + msg + Environment.NewLine);
                if (txtLog.TextLength > 50000) txtLog.Text = txtLog.Text.Substring(12000);
            }
            catch { }
        }

        private void CheckServerHealth()
        {
            bool online = IsPortListening("127.0.0.1", HUB_PORT, 900);
            if (online)
            {
                offlineStrikes = 0;
                lblStatusDot.ForeColor = Color.FromArgb(34, 197, 94);
                lblStatusText.Text = "KANAF HUB: ONLINE (Port " + HUB_PORT + ")";
                lblStatusText.ForeColor = Color.FromArgb(74, 222, 128);
                btnStartServer.Enabled = false;
                btnStopServer.Enabled = true;
            }
            else
            {
                lblStatusDot.ForeColor = Color.FromArgb(239, 68, 68);
                lblStatusText.Text = "KANAF HUB: OFFLINE";
                lblStatusText.ForeColor = Color.FromArgb(248, 113, 113);
                btnStartServer.Enabled = true;
                btnStopServer.Enabled = false;

                offlineStrikes++;
                if (autoRestart && !isExiting && offlineStrikes >= 2)
                {
                    offlineStrikes = 0;
                    LogMessage("Port " + HUB_PORT + " offline — auto-restarting Kanaf Hub...");
                    StartNodeServer();
                }
            }
        }

        private void RefreshPrinterHealthAsync()
        {
            ThreadPool.QueueUserWorkItem(_ => {
                try
                {
                    using (WebClient wc = new WebClient())
                    {
                        wc.Encoding = Encoding.UTF8;
                        string json = wc.DownloadString("http://127.0.0.1:" + HUB_PORT + "/api/print/health");
                        string pizza = json.Contains("\"pizza\"") && Regex.IsMatch(json, "\"pizza\"[^}]*\"online\"\\s*:\\s*true") ? "ONLINE" : "OFFLINE";
                        string burger = json.Contains("\"burger\"") && Regex.IsMatch(json, "\"burger\"[^}]*\"online\"\\s*:\\s*true") ? "ONLINE" : "OFFLINE";
                        string bar = json.Contains("\"bar\"") && Regex.IsMatch(json, "\"bar\"[^}]*\"online\"\\s*:\\s*true") ? "ONLINE" : "OFFLINE";
                        string summary = string.Format("Billing: USB POS-80  |  Pizza (.134): {0}  |  Burger (.133): {1}  |  Bar (.135): {2}", pizza, burger, bar);
                        LogMessage("[Printer Health] " + summary);
                        if (this.IsHandleCreated && !this.IsDisposed)
                        {
                            this.BeginInvoke(new Action(() => { lblPrintersStatus.Text = summary; }));
                        }
                    }
                }
                catch (Exception ex)
                {
                    LogMessage("[Printer Health] Waiting for hub: " + ex.Message);
                }
            });
        }

        private void TestAllFourPrintersAsync()
        {
            btnTestPrinters.Enabled = false;
            btnTestPrinters.Text = "Testing...";
            LogMessage("[Printer Test] Sending live test slips to Pizza (.134), Burger (.133), Bar (.135), and Billing (POS-80)...");

            ThreadPool.QueueUserWorkItem(_ => {
                try
                {
                    using (WebClient wc = new WebClient())
                    {
                        wc.Encoding = Encoding.UTF8;
                        wc.Headers[HttpRequestHeader.ContentType] = "application/json";
                        string json = wc.UploadString("http://127.0.0.1:" + HUB_PORT + "/api/print/test-all", "POST", "{}");
                        Func<string, string> fmt = (key) => {
                            Match m = Regex.Match(json, "\"" + key + "\"\\s*:\\s*\\{([^}]*)\\}");
                            if (!m.Success) return "N/A";
                            string block = m.Groups[1].Value;
                            bool ok = Regex.IsMatch(block, "\"success\"\\s*:\\s*true");
                            Match errM = Regex.Match(block, "\"error\"\\s*:\\s*\"([^\"]*)\"");
                            Match msM = Regex.Match(block, "\"latencyMs\"\\s*:\\s*(\\d+)");
                            string ms = msM.Success ? msM.Groups[1].Value + "ms" : "";
                            return ok ? ("OK (" + ms + ")") : ("FAILED: " + (errM.Success ? errM.Groups[1].Value : "Unreachable"));
                        };

                        string report =
                            "Billing (USB POS-80) : " + fmt("pos") + Environment.NewLine +
                            "Pizza (192.168.10.134): " + fmt("pizza") + Environment.NewLine +
                            "Burger (192.168.10.133): " + fmt("burger") + Environment.NewLine +
                            "Bar (192.168.10.135)   : " + fmt("bar");

                        LogMessage("[Printer Test Result]" + Environment.NewLine + report);
                        this.BeginInvoke(new Action(() => {
                            btnTestPrinters.Enabled = true;
                            btnTestPrinters.Text = "Test 4 Printers";
                            MessageBox.Show("Kanaf 4-Printer Test Results:\n\n" + report, "Kanaf 4-Printer Test", MessageBoxButtons.OK, MessageBoxIcon.Information);
                        }));
                    }
                }
                catch (Exception ex)
                {
                    LogMessage("[Printer Test] Error: " + ex.Message);
                    this.BeginInvoke(new Action(() => {
                        btnTestPrinters.Enabled = true;
                        btnTestPrinters.Text = "Test 4 Printers";
                        MessageBox.Show("Printer test failed: " + ex.Message, "Kanaf 4-Printer Test", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                    }));
                }
            });
        }

        private void CheckAndApplyRemoteUpdate()
        {
            btnRemoteUpdate.Enabled = false;
            btnRemoteUpdate.Text = "Checking...";
            LogMessage("[Remote OTA] Checking for Kanaf updates...");

            ThreadPool.QueueUserWorkItem(_ => {
                try
                {
                    using (WebClient wc = new WebClient())
                    {
                        wc.Encoding = Encoding.UTF8;
                        string res = wc.DownloadString("http://127.0.0.1:" + HUB_PORT + "/api/remote-update/check");
                        bool avail = Regex.IsMatch(res, "\"updateAvailable\"\\s*:\\s*true", RegexOptions.IgnoreCase);
                        Match curM = Regex.Match(res, "\"currentVersion\"\\s*:\\s*(\\d+)");
                        Match remM = Regex.Match(res, "\"remoteVersion\"\\s*:\\s*(\\d+)");
                        Match errM = Regex.Match(res, "\"error\"\\s*:\\s*\"([^\"]*)\"");
                        string curVer = curM.Success ? curM.Groups[1].Value : "?";
                        string remVer = remM.Success ? remM.Groups[1].Value : "?";

                        this.BeginInvoke(new Action(() => {
                            btnRemoteUpdate.Enabled = true;
                            btnRemoteUpdate.Text = "Check Updates";
                            if (!avail)
                            {
                                string info = errM.Success && !string.IsNullOrEmpty(errM.Groups[1].Value)
                                    ? "Update check could not reach server (offline or no manifest published yet).\n\nCurrent Version: v" + curVer
                                    : "Kanaf POS is already up to date!\n\nCurrent Version: v" + curVer;
                                LogMessage("[Remote OTA] Up to date (v" + curVer + ").");
                                MessageBox.Show(info, "Kanaf Remote Updates", MessageBoxButtons.OK, MessageBoxIcon.Information);
                                return;
                            }

                            DialogResult dr = MessageBox.Show(
                                "New Kanaf POS update available!\n\nCurrent: v" + curVer + "  ->  New: v" + remVer +
                                "\n\nAll saved data & 4-printer IPs are automatically backed up and preserved.\nInstall update now?",
                                "Kanaf Remote Update",
                                MessageBoxButtons.YesNo,
                                MessageBoxIcon.Question
                            );
                            if (dr == DialogResult.Yes)
                            {
                                ApplyRemoteUpdateAsync();
                            }
                        }));
                    }
                }
                catch (Exception ex)
                {
                    this.BeginInvoke(new Action(() => {
                        btnRemoteUpdate.Enabled = true;
                        btnRemoteUpdate.Text = "Check Updates";
                        LogMessage("[Remote OTA] Check error: " + ex.Message);
                        MessageBox.Show("Could not check updates: " + ex.Message, "Kanaf Remote Updates", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                    }));
                }
            });
        }

        private void ApplyRemoteUpdateAsync()
        {
            btnRemoteUpdate.Enabled = false;
            btnRemoteUpdate.Text = "Updating...";
            LogMessage("[Remote OTA] Downloading and applying update safely...");
            ThreadPool.QueueUserWorkItem(_ => {
                try
                {
                    using (WebClient wc = new WebClient())
                    {
                        wc.Encoding = Encoding.UTF8;
                        wc.Headers[HttpRequestHeader.ContentType] = "application/json";
                        string res = wc.UploadString("http://127.0.0.1:" + HUB_PORT + "/api/remote-update/apply", "POST", "{}");
                        LogMessage("[Remote OTA] " + res);
                        this.BeginInvoke(new Action(() => {
                            btnRemoteUpdate.Enabled = true;
                            btnRemoteUpdate.Text = "Check Updates";
                            MessageBox.Show("Update applied successfully!\nKanaf Hub is restarting automatically (all data & printer IPs preserved).", "Kanaf Remote Update", MessageBoxButtons.OK, MessageBoxIcon.Information);
                        }));
                    }
                }
                catch (Exception ex)
                {
                    this.BeginInvoke(new Action(() => {
                        btnRemoteUpdate.Enabled = true;
                        btnRemoteUpdate.Text = "Check Updates";
                        LogMessage("[Remote OTA] Apply failed: " + ex.Message);
                        MessageBox.Show("Update failed: " + ex.Message, "Kanaf Remote Update", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    }));
                }
            });
        }

        public void StartNodeServer()
        {
            if (serverProcess != null && !serverProcess.HasExited) return;
            if (IsPortListening("127.0.0.1", HUB_PORT, 600))
            {
                LogMessage("Kanaf Hub is already listening on Port " + HUB_PORT + ".");
                return;
            }

            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string serverJsPath = Path.Combine(baseDir, "server.js");
            if (!File.Exists(serverJsPath))
            {
                LogMessage("ERROR: server.js not found in " + baseDir);
                return;
            }

            string nodeExe = FindNodeExe();
            LogMessage("Starting Kanaf Hub (" + Path.GetFileName(nodeExe) + " server.js) on Port " + HUB_PORT + "...");

            try
            {
                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = nodeExe;
                psi.Arguments = "\"" + serverJsPath + "\"";
                psi.WorkingDirectory = baseDir;
                psi.UseShellExecute = false;
                psi.CreateNoWindow = true;
                psi.WindowStyle = ProcessWindowStyle.Hidden;
                psi.RedirectStandardOutput = true;
                psi.RedirectStandardError = true;
                psi.EnvironmentVariables["PORT"] = HUB_PORT.ToString();

                serverProcess = new Process();
                serverProcess.StartInfo = psi;
                serverProcess.EnableRaisingEvents = true;
                serverProcess.OutputDataReceived += (s, args) => { if (!string.IsNullOrEmpty(args.Data)) LogMessage(args.Data); };
                serverProcess.ErrorDataReceived += (s, args) => { if (!string.IsNullOrEmpty(args.Data)) LogMessage("[ERR] " + args.Data); };
                serverProcess.Exited += (s, args) => {
                    LogMessage("Kanaf Hub process exited.");
                    try { this.BeginInvoke(new Action(CheckServerHealth)); } catch { }
                };

                serverProcess.Start();
                serverProcess.BeginOutputReadLine();
                serverProcess.BeginErrorReadLine();
                LogMessage("Kanaf Hub started (PID: " + serverProcess.Id + ").");
            }
            catch (Exception ex)
            {
                LogMessage("Failed to start Kanaf Hub: " + ex.Message);
            }
        }

        public void StopNodeServer()
        {
            autoRestart = false;
            LogMessage("Stopping Kanaf Hub...");

            if (serverProcess != null)
            {
                try { if (!serverProcess.HasExited) serverProcess.Kill(); } catch { }
                serverProcess = null;
            }

            // ONLY stop node.exe running strictly inside THIS Kanaf folder — never disturb other software!
            KillKanafScopedNodeProcesses(AppDomain.CurrentDomain.BaseDirectory);
            Thread.Sleep(600);
            CheckServerHealth();
            LogMessage("Kanaf Hub stopped cleanly.");
        }

        public void RestartNodeServer()
        {
            StopNodeServer();
            autoRestart = true;
            Thread.Sleep(700);
            StartNodeServer();
        }

        public static void KillKanafScopedNodeProcesses(string kanafDir)
        {
            // 1. Kill ONLY the exact process listening strictly on Kanaf's dedicated port 5055
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo("netstat.exe", "-ano -p TCP");
                psi.UseShellExecute = false;
                psi.CreateNoWindow = true;
                psi.RedirectStandardOutput = true;
                using (Process np = Process.Start(psi))
                {
                    string output = np.StandardOutput.ReadToEnd();
                    np.WaitForExit(3000);
                    string needle = ":" + HUB_PORT.ToString();
                    foreach (string rawLine in output.Split(new char[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries))
                    {
                        string line = rawLine.Trim();
                        if (line.IndexOf("LISTENING", StringComparison.OrdinalIgnoreCase) < 0) continue;
                        string[] cols = line.Split(new char[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries);
                        if (cols.Length < 5) continue;
                        if (!cols[1].EndsWith(needle, StringComparison.OrdinalIgnoreCase)) continue;
                        int pid;
                        if (int.TryParse(cols[cols.Length - 1], out pid) && pid > 4)
                        {
                            try
                            {
                                Process target = Process.GetProcessById(pid);
                                if (target != null && !target.HasExited)
                                {
                                    target.Kill();
                                    target.WaitForExit(1500);
                                }
                            }
                            catch { }
                        }
                    }
                }
            }
            catch { }

            // 2. Also kill any node.exe whose binary resides inside kanafDir
            try
            {
                string normDir = Path.GetFullPath(kanafDir).TrimEnd('\\') + "\\";
                foreach (Process p in Process.GetProcessesByName("node"))
                {
                    try
                    {
                        string exePath = p.MainModule != null ? p.MainModule.FileName : "";
                        if (!string.IsNullOrEmpty(exePath) && exePath.StartsWith(normDir, StringComparison.OrdinalIgnoreCase))
                        {
                            p.Kill();
                            p.WaitForExit(1500);
                        }
                    }
                    catch { }
                }
            }
            catch { }
        }

        private string FindNodeExe()
        {
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string[] candidates = new string[] {
                Path.Combine(baseDir, "node.exe"),
                Path.Combine(baseDir, "bin", "node.exe"),
                @"C:\Program Files\nodejs\node.exe",
                @"C:\Program Files (x86)\nodejs\node.exe"
            };
            foreach (string c in candidates)
            {
                if (File.Exists(c)) return c;
            }
            return "node";
        }

        private static string GetLocalLanIp()
        {
            try
            {
                foreach (NetworkInterface ni in NetworkInterface.GetAllNetworkInterfaces())
                {
                    if (ni.OperationalStatus != OperationalStatus.Up) continue;
                    if (ni.NetworkInterfaceType == NetworkInterfaceType.Loopback) continue;
                    foreach (UnicastIPAddressInformation ip in ni.GetIPProperties().UnicastAddresses)
                    {
                        if (ip.Address.AddressFamily == AddressFamily.InterNetwork)
                        {
                            string s = ip.Address.ToString();
                            if (s.StartsWith("192.168.") || s.StartsWith("10.")) return s;
                        }
                    }
                }
            }
            catch { }
            return "127.0.0.1";
        }

        private bool IsPortListening(string host, int port, int timeoutMs)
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

        private bool IsAutoStartEnabled()
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", false))
                    return key != null && key.GetValue("KanafCentralServerHub") != null;
            }
            catch { return false; }
        }

        private void SetAutoStart(bool enable)
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", true))
                {
                    if (key == null) return;
                    if (enable)
                    {
                        key.SetValue("KanafCentralServerHub", "\"" + Application.ExecutablePath + "\" --minimized");
                        LogMessage("Auto-start on Windows Boot enabled.");
                    }
                    else
                    {
                        key.DeleteValue("KanafCentralServerHub", false);
                        LogMessage("Auto-start on Windows Boot disabled.");
                    }
                }
            }
            catch (Exception ex) { LogMessage("AutoStart error: " + ex.Message); }
        }

        private void ConfigureFirewall()
        {
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo("netsh.exe",
                    "advfirewall firewall add rule name=\"Kanaf POS Server Hub\" dir=in action=allow protocol=TCP localport=" + HUB_PORT);
                psi.CreateNoWindow = true;
                psi.UseShellExecute = false;
                Process.Start(psi).WaitForExit(3000);
                LogMessage("Windows Firewall rule configured for TCP Port " + HUB_PORT + ".");
                MessageBox.Show("Firewall rule configured for Kanaf POS (Port " + HUB_PORT + ").", "Kanaf Server Hub", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
            catch (Exception ex) { LogMessage("Firewall note: " + ex.Message); }
        }

        private void ExitFullApplication()
        {
            isExiting = true;
            autoRestart = false;
            if (trayIcon != null) { trayIcon.Visible = false; trayIcon.Dispose(); }
            StopNodeServer();
            Application.ExitThread();
            Environment.Exit(0);
        }
    }

    public static class Program
    {
        [STAThread]
        public static void Main(string[] args)
        {
            bool startMinimized = false;
            if (args != null)
            {
                foreach (string a in args)
                {
                    string l = a.ToLower();
                    if (l == "--minimized" || l == "-m" || l == "--silent") startMinimized = true;
                }
            }

            bool createdNew;
            using (Mutex mutex = new Mutex(true, "KanafPOS_ServerHub_SingleInstance_5055", out createdNew))
            {
                if (!createdNew)
                {
                    if (startMinimized) return;
                    try
                    {
                        int curId = Process.GetCurrentProcess().Id;
                        foreach (Process p in Process.GetProcessesByName("KanafServer"))
                        {
                            if (p.Id != curId)
                            {
                                try { p.Kill(); p.WaitForExit(1000); } catch { }
                            }
                        }
                    }
                    catch { }
                }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);

                ServerForm form = new ServerForm();
                if (startMinimized)
                {
                    form.WindowState = FormWindowState.Minimized;
                    form.ShowInTaskbar = false;
                    form.Opacity = 0;
                }
                Application.Run(form);
            }
        }
    }
}

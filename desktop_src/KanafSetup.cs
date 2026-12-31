using System;
using System.ComponentModel;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Kanaf Sweets & Bakers POS Installer")]
[assembly: AssemblyDescription("One-Click Standalone Installer for Kanaf Sweets & Bakers POS & 4-Printer KOT Hub")]
[assembly: AssemblyProduct("Kanaf Sweets & Bakers POS")]
[assembly: AssemblyVersion("2.0.0.0")]
[assembly: AssemblyFileVersion("2.0.0.0")]

namespace KanafPOSSetup
{
    public class SetupForm : Form
    {
        private TextBox txtInstallDir;
        private Button btnBrowse;
        private CheckBox chkDesktopShortcuts;
        private CheckBox chkStartOnBoot;
        private CheckBox chkFirewall;
        private CheckBox chkLaunchNow;
        private ProgressBar progressBar;
        private Label lblStatus;
        private Button btnInstall;
        private BackgroundWorker worker;
        private bool isFinished = false;

        public SetupForm()
        {
            InitializeComponent();
        }

        private void InitializeComponent()
        {
            this.Text = "Kanaf Sweets & Bakers — POS & 4-Printer Setup";
            this.Size = new Size(590, 515);
            this.FormBorderStyle = FormBorderStyle.FixedDialog;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = Color.FromArgb(26, 7, 13);
            this.ForeColor = Color.White;

            try { this.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            // Header Banner
            Panel pnlHeader = new Panel();
            pnlHeader.Dock = DockStyle.Top;
            pnlHeader.Height = 104;
            pnlHeader.BackColor = Color.FromArgb(68, 1, 18); // Kanaf Deep Burgundy
            pnlHeader.Paint += (s, e) => {
                using (Pen goldPen = new Pen(Color.FromArgb(232, 207, 175), 2))
                    e.Graphics.DrawLine(goldPen, 0, pnlHeader.Height - 1, pnlHeader.Width, pnlHeader.Height - 1);
            };

            Label lblBrand = new Label();
            lblBrand.Text = "KANAF SWEETS & BAKERS";
            lblBrand.Font = new Font("Segoe UI", 17F, FontStyle.Bold);
            lblBrand.ForeColor = Color.FromArgb(232, 207, 175);
            lblBrand.Location = new Point(22, 16);
            lblBrand.AutoSize = true;
            pnlHeader.Controls.Add(lblBrand);

            Label lblTitle = new Label();
            lblTitle.Text = "STANDALONE POS + 4-PRINTER KOT HUB INSTALLER";
            lblTitle.Font = new Font("Segoe UI", 10.5F, FontStyle.Bold);
            lblTitle.ForeColor = Color.White;
            lblTitle.Location = new Point(24, 50);
            lblTitle.AutoSize = true;
            pnlHeader.Controls.Add(lblTitle);

            Label lblSub = new Label();
            lblSub.Text = "Billing (USB POS-80)  •  Pizza (.134)  •  Burger (.133)  •  Bar (.135)  •  Port 5055";
            lblSub.Font = new Font("Segoe UI", 8.8F, FontStyle.Regular);
            lblSub.ForeColor = Color.FromArgb(230, 215, 200);
            lblSub.Location = new Point(24, 74);
            lblSub.AutoSize = true;
            pnlHeader.Controls.Add(lblSub);

            this.Controls.Add(pnlHeader);

            int curY = 122;

            Label lblDir = new Label();
            lblDir.Text = "Installation Folder (Safe & Isolated — Does Not Affect Any Other POS Software):";
            lblDir.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
            lblDir.ForeColor = Color.FromArgb(232, 207, 175);
            lblDir.Location = new Point(24, curY);
            lblDir.AutoSize = true;
            this.Controls.Add(lblDir);
            curY += 24;

            txtInstallDir = new TextBox();
            txtInstallDir.Text = @"C:\KanafPOS";
            txtInstallDir.Font = new Font("Segoe UI", 10F);
            txtInstallDir.Location = new Point(24, curY);
            txtInstallDir.Size = new Size(430, 26);
            this.Controls.Add(txtInstallDir);

            btnBrowse = new Button();
            btnBrowse.Text = "Browse...";
            btnBrowse.Font = new Font("Segoe UI", 9F);
            btnBrowse.Location = new Point(464, curY - 1);
            btnBrowse.Size = new Size(88, 28);
            btnBrowse.FlatStyle = FlatStyle.Flat;
            btnBrowse.BackColor = Color.FromArgb(68, 1, 18);
            btnBrowse.ForeColor = Color.White;
            btnBrowse.Click += (s, e) => {
                using (FolderBrowserDialog fbd = new FolderBrowserDialog())
                {
                    fbd.Description = "Select Installation Folder for Kanaf POS";
                    fbd.SelectedPath = txtInstallDir.Text;
                    if (fbd.ShowDialog() == DialogResult.OK) txtInstallDir.Text = fbd.SelectedPath;
                }
            };
            this.Controls.Add(btnBrowse);
            curY += 42;

            Label lblOpt = new Label();
            lblOpt.Text = "Setup Options (Existing kanaf-data.json & Printer IPs Are Always Preserved):";
            lblOpt.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
            lblOpt.ForeColor = Color.FromArgb(232, 207, 175);
            lblOpt.Location = new Point(24, curY);
            lblOpt.AutoSize = true;
            this.Controls.Add(lblOpt);
            curY += 24;

            chkDesktopShortcuts = CreateCheck("Create Desktop Shortcuts (Kanaf POS & Kanaf Server Hub)", true, 24, curY);
            this.Controls.Add(chkDesktopShortcuts);
            curY += 27;

            chkStartOnBoot = CreateCheck("Auto-Start Kanaf 24/7 Server Hub on Windows Boot", true, 24, curY);
            this.Controls.Add(chkStartOnBoot);
            curY += 27;

            chkFirewall = CreateCheck("Allow Windows Firewall Port 5055 (Kanaf Dedicated Port)", true, 24, curY);
            this.Controls.Add(chkFirewall);
            curY += 27;

            chkLaunchNow = CreateCheck("Launch Kanaf POS & 4-Printer Server Hub immediately after install", true, 24, curY);
            this.Controls.Add(chkLaunchNow);
            curY += 38;

            lblStatus = new Label();
            lblStatus.Text = "Ready to install Kanaf Sweets & Bakers POS. Click Install below.";
            lblStatus.Font = new Font("Segoe UI", 9F, FontStyle.Regular);
            lblStatus.ForeColor = Color.FromArgb(230, 225, 220);
            lblStatus.Location = new Point(24, curY);
            lblStatus.Size = new Size(528, 22);
            this.Controls.Add(lblStatus);
            curY += 24;

            progressBar = new ProgressBar();
            progressBar.Location = new Point(24, curY);
            progressBar.Size = new Size(528, 20);
            progressBar.Style = ProgressBarStyle.Continuous;
            this.Controls.Add(progressBar);
            curY += 34;

            btnInstall = new Button();
            btnInstall.Text = "Install Kanaf POS Now";
            btnInstall.Font = new Font("Segoe UI", 11F, FontStyle.Bold);
            btnInstall.BackColor = Color.FromArgb(232, 207, 175);
            btnInstall.ForeColor = Color.FromArgb(44, 1, 12);
            btnInstall.FlatStyle = FlatStyle.Flat;
            btnInstall.FlatAppearance.BorderSize = 0;
            btnInstall.Location = new Point(24, curY);
            btnInstall.Size = new Size(528, 44);
            btnInstall.Cursor = Cursors.Hand;
            btnInstall.Click += BtnInstall_Click;
            this.Controls.Add(btnInstall);

            worker = new BackgroundWorker();
            worker.WorkerReportsProgress = true;
            worker.DoWork += Worker_DoWork;
            worker.ProgressChanged += (s, e) => {
                progressBar.Value = Math.Min(100, Math.Max(0, e.ProgressPercentage));
                lblStatus.Text = (string)e.UserState;
            };
            worker.RunWorkerCompleted += Worker_RunWorkerCompleted;
        }

        private CheckBox CreateCheck(string text, bool isChecked, int x, int y)
        {
            CheckBox chk = new CheckBox();
            chk.Text = text;
            chk.Checked = isChecked;
            chk.Font = new Font("Segoe UI", 9F);
            chk.ForeColor = Color.FromArgb(240, 235, 230);
            chk.Location = new Point(x, y);
            chk.AutoSize = true;
            return chk;
        }

        private void BtnInstall_Click(object sender, EventArgs e)
        {
            if (isFinished)
            {
                FinishAndLaunch();
                return;
            }
            if (worker.IsBusy) return;

            btnInstall.Enabled = false;
            btnInstall.Text = "Installing Kanaf POS...";
            btnBrowse.Enabled = false;
            txtInstallDir.Enabled = false;
            chkDesktopShortcuts.Enabled = false;
            chkStartOnBoot.Enabled = false;
            chkFirewall.Enabled = false;
            chkLaunchNow.Enabled = false;

            worker.RunWorkerAsync(txtInstallDir.Text.Trim());
        }

        private void FinishAndLaunch()
        {
            string targetDir = txtInstallDir.Text.Trim();
            string serverExe = Path.Combine(targetDir, "KanafServer.exe");
            string posExe = Path.Combine(targetDir, "KanafPOS.exe");

            if (chkLaunchNow.Checked)
            {
                try
                {
                    if (File.Exists(serverExe))
                        Process.Start(new ProcessStartInfo(serverExe, "--minimized") { WorkingDirectory = targetDir });
                }
                catch { }

                Thread.Sleep(800);

                try
                {
                    if (File.Exists(posExe))
                        Process.Start(new ProcessStartInfo(posExe) { WorkingDirectory = targetDir });
                }
                catch { }
            }
            this.Close();
        }

        private void Worker_DoWork(object sender, DoWorkEventArgs e)
        {
            string installDir = (string)e.Argument;
            if (string.IsNullOrWhiteSpace(installDir)) installDir = @"C:\KanafPOS";

            // Step 1: Test directory write access (fallback to LocalAppData if C:\ blocked)
            worker.ReportProgress(5, "Preparing installation directory...");
            try
            {
                Directory.CreateDirectory(installDir);
                string probe = Path.Combine(installDir, "_kanaf_write_test.tmp");
                File.WriteAllText(probe, "ok");
                File.Delete(probe);
            }
            catch
            {
                installDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "KanafPOS");
                Directory.CreateDirectory(installDir);
            }

            // Step 2: Safely stop ONLY existing Kanaf processes (Port 5055 + installDir — NEVER touches other POS software!)
            worker.ReportProgress(10, "Stopping any existing Kanaf POS instance on Port 5055...");
            KillScopedProcesses(installDir);
            Thread.Sleep(900);

            // Step 3: Extract KanafPayload.zip
            worker.ReportProgress(15, "Extracting Kanaf POS & bundled Node runtime...");
            using (Stream resStream = Assembly.GetExecutingAssembly().GetManifestResourceStream("KanafPayload.zip"))
            {
                if (resStream == null)
                    throw new Exception("Embedded KanafPayload.zip not found inside installer!");

                string tempZip = Path.Combine(Path.GetTempPath(), "kanaf_setup_" + Guid.NewGuid().ToString("N") + ".zip");
                try
                {
                    using (FileStream fs = new FileStream(tempZip, FileMode.Create, FileAccess.Write))
                        resStream.CopyTo(fs);

                    using (ZipArchive archive = ZipFile.OpenRead(tempZip))
                    {
                        int total = archive.Entries.Count;
                        int count = 0;
                        foreach (ZipArchiveEntry entry in archive.Entries)
                        {
                            count++;
                            string relName = entry.FullName.Replace('/', '\\');
                            string destPath = Path.Combine(installDir, relName);

                            if (string.IsNullOrEmpty(entry.Name))
                            {
                                Directory.CreateDirectory(destPath);
                                continue;
                            }

                            // NEVER overwrite existing live database or printer config on upgrade!
                            if ((relName.Equals("kanaf-data.json", StringComparison.OrdinalIgnoreCase) ||
                                 relName.Equals("kanaf-pos-config.json", StringComparison.OrdinalIgnoreCase)) &&
                                File.Exists(destPath))
                            {
                                continue;
                            }

                            string destDir = Path.GetDirectoryName(destPath);
                            if (!Directory.Exists(destDir)) Directory.CreateDirectory(destDir);

                            Exception lastExtractErr = null;
                            for (int retry = 0; retry < 6; retry++)
                            {
                                try
                                {
                                    entry.ExtractToFile(destPath, true);
                                    lastExtractErr = null;
                                    break;
                                }
                                catch (IOException ex)
                                {
                                    lastExtractErr = ex;
                                    if (retry == 2) KillScopedProcesses(installDir);
                                    Thread.Sleep(350);
                                }
                            }
                            if (lastExtractErr != null &&
                                (relName.Equals("server.js", StringComparison.OrdinalIgnoreCase) ||
                                 relName.Equals("printerHelper.js", StringComparison.OrdinalIgnoreCase)))
                            {
                                throw new IOException("Could not update locked file " + relName + ". Please close Kanaf Server Hub from system tray and click Retry.", lastExtractErr);
                            }

                            if (count % 10 == 0 || count == total)
                            {
                                int pct = 15 + (int)((count / (float)total) * 60);
                                worker.ReportProgress(pct, string.Format("Extracting files ({0}/{1}): {2}", count, total, entry.Name));
                            }
                        }
                    }
                }
                finally
                {
                    try { if (File.Exists(tempZip)) File.Delete(tempZip); } catch { }
                }
            }

            // Seed initial kanaf-data.json and kanaf-pos-config.json ONLY if they don't already exist
            string liveData = Path.Combine(installDir, "kanaf-data.json");
            string seedData = Path.Combine(installDir, "kanaf-data.seed.json");
            if (!File.Exists(liveData) && File.Exists(seedData))
            {
                File.Copy(seedData, liveData, false);
            }

            string liveCfg = Path.Combine(installDir, "kanaf-pos-config.json");
            string seedCfg = Path.Combine(installDir, "kanaf-pos-config.seed.json");
            if (!File.Exists(liveCfg) && File.Exists(seedCfg))
            {
                File.Copy(seedCfg, liveCfg, false);
            }

            // Step 4: Shortcuts
            if (chkDesktopShortcuts.Checked)
            {
                worker.ReportProgress(80, "Creating Desktop & Start Menu shortcuts...");
                string desktop = Environment.GetFolderPath(Environment.SpecialFolder.Desktop);
                string posExe = Path.Combine(installDir, "KanafPOS.exe");
                string srvExe = Path.Combine(installDir, "KanafServer.exe");
                string icoPath = Path.Combine(installDir, "assets", "kanaf.ico");
                if (!File.Exists(icoPath)) icoPath = posExe;

                CreateShortcut(Path.Combine(desktop, "Kanaf POS.lnk"), posExe, installDir, icoPath + ",0", "Kanaf Sweets & Bakers POS");
                CreateShortcut(Path.Combine(desktop, "Kanaf Server Hub.lnk"), srvExe, installDir, icoPath + ",0", "Kanaf Sweets & Bakers 24/7 Server & 4-Printer Hub");

                try
                {
                    string startMenu = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Kanaf Sweets & Bakers");
                    Directory.CreateDirectory(startMenu);
                    CreateShortcut(Path.Combine(startMenu, "Kanaf POS.lnk"), posExe, installDir, icoPath + ",0", "Kanaf Sweets & Bakers POS");
                    CreateShortcut(Path.Combine(startMenu, "Kanaf Server Hub.lnk"), srvExe, installDir, icoPath + ",0", "Kanaf 24/7 Server Hub");
                }
                catch { }
            }

            // Step 5: Startup Registration
            if (chkStartOnBoot.Checked)
            {
                worker.ReportProgress(88, "Enabling 24/7 Server Hub auto-start on Windows Boot...");
                try
                {
                    string srvExe = Path.Combine(installDir, "KanafServer.exe");
                    using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", true))
                    {
                        if (key != null && File.Exists(srvExe))
                            key.SetValue("KanafCentralServerHub", "\"" + srvExe + "\" --minimized");
                    }
                }
                catch { }
            }

            // Step 6: Firewall
            if (chkFirewall.Checked)
            {
                worker.ReportProgress(94, "Configuring Windows Firewall for Kanaf Port 5055...");
                try
                {
                    ProcessStartInfo psi = new ProcessStartInfo("netsh.exe",
                        "advfirewall firewall add rule name=\"Kanaf POS Server Hub\" dir=in action=allow protocol=TCP localport=5055");
                    psi.CreateNoWindow = true;
                    psi.UseShellExecute = false;
                    Process.Start(psi).WaitForExit(3000);
                }
                catch { }
            }

            e.Result = installDir;
            worker.ReportProgress(100, "Kanaf POS installation completed successfully!");
        }

        private void Worker_RunWorkerCompleted(object sender, RunWorkerCompletedEventArgs e)
        {
            if (e.Error != null)
            {
                lblStatus.Text = "Installation error: " + e.Error.Message;
                lblStatus.ForeColor = Color.FromArgb(248, 113, 113);
                btnInstall.Text = "Retry Installation";
                btnInstall.BackColor = Color.FromArgb(185, 28, 28);
                btnInstall.ForeColor = Color.White;
                btnInstall.Enabled = true;
                MessageBox.Show("Setup encountered an error:\n" + e.Error.Message, "Kanaf Setup Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return;
            }

            string finalDir = e.Result as string;
            if (!string.IsNullOrEmpty(finalDir)) txtInstallDir.Text = finalDir;
            isFinished = true;
            lblStatus.Text = "Kanaf POS installed in " + txtInstallDir.Text + "! All 4 printers pre-configured.";
            lblStatus.ForeColor = Color.FromArgb(74, 222, 128);

            btnInstall.Text = "Finish & Launch Kanaf POS";
            btnInstall.BackColor = Color.FromArgb(34, 197, 94);
            btnInstall.ForeColor = Color.FromArgb(10, 30, 15);
            btnInstall.Enabled = true;
            chkLaunchNow.Enabled = true;
        }

        private static void KillProcessListeningOnPort(int port)
        {
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo("netstat.exe", "-ano -p TCP");
                psi.UseShellExecute = false;
                psi.CreateNoWindow = true;
                psi.RedirectStandardOutput = true;
                using (Process p = Process.Start(psi))
                {
                    string output = p.StandardOutput.ReadToEnd();
                    p.WaitForExit(3000);
                    string needle = ":" + port.ToString();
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
                                    target.WaitForExit(2000);
                                }
                            }
                            catch { }
                        }
                    }
                }
            }
            catch { }
        }

        private static void KillScopedProcesses(string installDir)
        {
            // 1. Stop Kanaf desktop wrappers first so KanafServer watchdog does not respawn node.exe
            string[] kanafWrappers = new string[] { "KanafServer", "KanafPOS" };
            foreach (string name in kanafWrappers)
            {
                try
                {
                    foreach (Process p in Process.GetProcessesByName(name))
                    {
                        try { p.Kill(); p.WaitForExit(1500); } catch { }
                    }
                }
                catch { }
            }

            // 2. Kill ONLY the exact process listening on Kanaf's dedicated port 5055 (NEVER touches other POS software!)
            KillProcessListeningOnPort(5055);

            // 3. Also kill any node.exe whose binary resides inside installDir
            string normDir = Path.GetFullPath(installDir).TrimEnd('\\') + "\\";
            try
            {
                foreach (Process p in Process.GetProcessesByName("node"))
                {
                    try
                    {
                        string exe = p.MainModule != null ? p.MainModule.FileName : "";
                        if (!string.IsNullOrEmpty(exe) && exe.StartsWith(normDir, StringComparison.OrdinalIgnoreCase))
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

        private static void CreateShortcut(string shortcutPath, string targetPath, string workingDir, string iconPath, string description)
        {
            try
            {
                Type shellType = Type.GetTypeFromProgID("WScript.Shell");
                if (shellType != null)
                {
                    object shell = Activator.CreateInstance(shellType);
                    object shortcut = shellType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { shortcutPath });
                    Type st = shortcut.GetType();
                    st.InvokeMember("TargetPath", BindingFlags.SetProperty, null, shortcut, new object[] { targetPath });
                    st.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, shortcut, new object[] { workingDir });
                    if (!string.IsNullOrEmpty(iconPath))
                        st.InvokeMember("IconLocation", BindingFlags.SetProperty, null, shortcut, new object[] { iconPath });
                    st.InvokeMember("Description", BindingFlags.SetProperty, null, shortcut, new object[] { description });
                    st.InvokeMember("Save", BindingFlags.InvokeMethod, null, shortcut, null);
                }
            }
            catch { }
        }

        [STAThread]
        public static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new SetupForm());
        }
    }
}

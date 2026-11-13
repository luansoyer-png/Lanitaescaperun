using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

namespace LanitaRun.Backgrounds
{
    public class Generator
    {
        private const int W = 2752;
        private const int H = 1536;

        public static void GenerateAll(string baseDir)
        {
            Console.WriteLine("Starting Background Generation for Phases 4 to 10...");
            GeneratePhase04(Path.Combine(baseDir, "fase04", "fundos"));
            GeneratePhase05(Path.Combine(baseDir, "fase05", "fundos"));
            GeneratePhase06(Path.Combine(baseDir, "fase06", "fundos"));
            GeneratePhase07(Path.Combine(baseDir, "fase07", "fundos"));
            GeneratePhase08(Path.Combine(baseDir, "fase08", "fundos"));
            GeneratePhase09(Path.Combine(baseDir, "fase09", "fundos"));
            GeneratePhase10(Path.Combine(baseDir, "fase10", "fundos"));
            Console.WriteLine("All 21 backgrounds generated successfully!");
        }

        // Seamless Edge Enforcer (zero seam diff between column 0 and column W-1)
        public static void EnsureSeamless(Bitmap bmp, int blendWidth = 48)
        {
            int w = bmp.Width;
            int h = bmp.Height;
            BitmapData data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int stride = data.Stride;
            byte[] bytes = new byte[stride * h];
            Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);

            for (int y = 0; y < h; y++)
            {
                int rowOffset = y * stride;
                for (int d = 0; d < blendWidth; d++)
                {
                    double t = (double)d / blendWidth;
                    double factor = 0.5 * (1.0 + Math.Cos(t * Math.PI)); // 1.0 at d=0, 0.0 at d=blendWidth

                    int leftIdx = rowOffset + (d * 4);
                    int rightIdx = rowOffset + ((w - 1 - d) * 4);

                    byte bL = bytes[leftIdx];
                    byte gL = bytes[leftIdx + 1];
                    byte rL = bytes[leftIdx + 2];

                    byte bR = bytes[rightIdx];
                    byte gR = bytes[rightIdx + 1];
                    byte rR = bytes[rightIdx + 2];

                    byte avgB = (byte)((bL + bR) / 2);
                    byte avgG = (byte)((gL + gR) / 2);
                    byte avgR = (byte)((rL + rR) / 2);

                    bytes[leftIdx] = (byte)(bL * (1.0 - factor) + avgB * factor);
                    bytes[leftIdx + 1] = (byte)(gL * (1.0 - factor) + avgG * factor);
                    bytes[leftIdx + 2] = (byte)(rL * (1.0 - factor) + avgR * factor);

                    bytes[rightIdx] = (byte)(bR * (1.0 - factor) + avgB * factor);
                    bytes[rightIdx + 1] = (byte)(gR * (1.0 - factor) + avgG * factor);
                    bytes[rightIdx + 2] = (byte)(rR * (1.0 - factor) + avgR * factor);
                }

                // Guarantee 100% exact equality at d=0
                int firstIdx = rowOffset;
                int lastIdx = rowOffset + ((w - 1) * 4);
                bytes[firstIdx] = bytes[lastIdx];
                bytes[firstIdx + 1] = bytes[lastIdx + 1];
                bytes[firstIdx + 2] = bytes[lastIdx + 2];
                bytes[firstIdx + 3] = bytes[lastIdx + 3];
            }

            Marshal.Copy(bytes, 0, data.Scan0, bytes.Length);
            bmp.UnlockBits(data);
        }

        private static void SaveBmp(Bitmap bmp, string path)
        {
            EnsureSeamless(bmp, 48);
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            bmp.Save(path, ImageFormat.Png);
            Console.WriteLine("Saved: " + path);
        }

        // ==========================================
        // FASE 04: CIDADE DO MÉXICO (MEXICO CITY)
        // ==========================================
        public static void GeneratePhase04(string outDir)
        {
            // Day
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(25, 75, 140), Color.FromArgb(245, 160, 95)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawVolcanoes(g, W, H, Color.FromArgb(140, 110, 135), Color.FromArgb(190, 140, 150));
                DrawMexicoFarSkyline(g, W, H, Color.FromArgb(110, 90, 120));
                DrawMexicoMidground(g, W, H, isNight: false, isGameOver: false);
                DrawMexicoForeground(g, W, H, isNight: false, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo.png"));
            }

            // Night
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(8, 12, 35), Color.FromArgb(30, 25, 65)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawStars(g, W, H / 2, 120, 42);
                DrawMoon(g, W * 0.82f, H * 0.18f, 50, Color.FromArgb(255, 250, 220));

                DrawVolcanoes(g, W, H, Color.FromArgb(20, 22, 45), Color.FromArgb(35, 30, 60));
                DrawMexicoFarSkyline(g, W, H, Color.FromArgb(25, 28, 55));
                DrawMexicoMidground(g, W, H, isNight: true, isGameOver: false);
                DrawMexicoForeground(g, W, H, isNight: true, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_noite.png"));
            }

            // Game Over
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(35, 5, 15), Color.FromArgb(90, 15, 30)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawVolcanoes(g, W, H, Color.FromArgb(45, 10, 20), Color.FromArgb(70, 15, 25));
                DrawMexicoFarSkyline(g, W, H, Color.FromArgb(40, 8, 18));
                DrawMexicoMidground(g, W, H, isNight: true, isGameOver: true);
                DrawMexicoForeground(g, W, H, isNight: true, isGameOver: true);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_game_over.png"));
            }
        }

        // ==========================================
        // FASE 05: HAVAÍ (HAWAII)
        // ==========================================
        public static void GeneratePhase05(string outDir)
        {
            // Day
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(30, 130, 220), Color.FromArgb(250, 210, 140)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawHawaiiMountains(g, W, H, Color.FromArgb(45, 115, 95), Color.FromArgb(70, 155, 110));
                DrawHawaiiOcean(g, W, H, isNight: false, isGameOver: false);
                DrawHawaiiCoastline(g, W, H, isNight: false, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo.png"));
            }

            // Night
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(5, 12, 38), Color.FromArgb(20, 35, 75)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawStars(g, W, H / 2, 140, 55);
                DrawMoon(g, W * 0.78f, H * 0.16f, 45, Color.FromArgb(255, 245, 210));

                DrawHawaiiMountains(g, W, H, Color.FromArgb(12, 28, 42), Color.FromArgb(18, 42, 58));
                DrawHawaiiOcean(g, W, H, isNight: true, isGameOver: false);
                DrawHawaiiCoastline(g, W, H, isNight: true, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_noite.png"));
            }

            // Game Over
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(30, 8, 12), Color.FromArgb(85, 20, 25)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawHawaiiMountains(g, W, H, Color.FromArgb(45, 15, 20), Color.FromArgb(65, 22, 28));
                DrawHawaiiOcean(g, W, H, isNight: true, isGameOver: true);
                DrawHawaiiCoastline(g, W, H, isNight: true, isGameOver: true);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_game_over.png"));
            }
        }

        // ==========================================
        // FASE 06: USHUAIA (FIM DO MUNDO)
        // ==========================================
        public static void GeneratePhase06(string outDir)
        {
            // Day
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(40, 100, 160), Color.FromArgb(185, 220, 240)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawGlacialMountains(g, W, H, Color.FromArgb(140, 175, 205), Color.FromArgb(220, 240, 255));
                DrawUshuaiaChannel(g, W, H, isNight: false, isGameOver: false);
                DrawUshuaiaForeground(g, W, H, isNight: false, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo.png"));
            }

            // Night with Aurora Australis
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(5, 10, 28), Color.FromArgb(15, 25, 55)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawStars(g, W, (int)(H * 0.6), 180, 66);
                DrawAuroraAustralis(g, W, (int)(H * 0.45));

                DrawGlacialMountains(g, W, H, Color.FromArgb(15, 30, 50), Color.FromArgb(30, 65, 95));
                DrawUshuaiaChannel(g, W, H, isNight: true, isGameOver: false);
                DrawUshuaiaForeground(g, W, H, isNight: true, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_noite.png"));
            }

            // Game Over
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(30, 5, 20), Color.FromArgb(75, 15, 40)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawGlacialMountains(g, W, H, Color.FromArgb(40, 12, 28), Color.FromArgb(60, 20, 45));
                DrawUshuaiaChannel(g, W, H, isNight: true, isGameOver: true);
                DrawUshuaiaForeground(g, W, H, isNight: true, isGameOver: true);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_game_over.png"));
            }
        }

        // ==========================================
        // FASE 07: LUANDA (ANGOLA)
        // ==========================================
        public static void GeneratePhase07(string outDir)
        {
            // Day
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(55, 45, 110), Color.FromArgb(245, 140, 75)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawLuandaBay(g, W, H, isNight: false, isGameOver: false);
                DrawLuandaFortressAndSkyline(g, W, H, isNight: false, isGameOver: false);
                DrawLuandaPromenade(g, W, H, isNight: false, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo.png"));
            }

            // Night
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(12, 10, 32), Color.FromArgb(28, 20, 60)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawStars(g, W, H / 2, 130, 77);
                DrawMoon(g, W * 0.85f, H * 0.15f, 48, Color.FromArgb(255, 230, 170));

                DrawLuandaBay(g, W, H, isNight: true, isGameOver: false);
                DrawLuandaFortressAndSkyline(g, W, H, isNight: true, isGameOver: false);
                DrawLuandaPromenade(g, W, H, isNight: true, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_noite.png"));
            }

            // Game Over
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(38, 8, 14), Color.FromArgb(95, 22, 28)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawLuandaBay(g, W, H, isNight: true, isGameOver: true);
                DrawLuandaFortressAndSkyline(g, W, H, isNight: true, isGameOver: true);
                DrawLuandaPromenade(g, W, H, isNight: true, isGameOver: true);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_game_over.png"));
            }
        }

        // ==========================================
        // FASE 08: SIDNEY (SYDNEY)
        // ==========================================
        public static void GeneratePhase08(string outDir)
        {
            // Day
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(35, 115, 210), Color.FromArgb(195, 225, 250)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawSydneyHarbour(g, W, H, isNight: false, isGameOver: false);
                DrawSydneyOperaAndBridge(g, W, H, isNight: false, isGameOver: false);
                DrawSydneyQuay(g, W, H, isNight: false, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo.png"));
            }

            // Night (Vivid Sydney Festival Lights)
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(6, 12, 36), Color.FromArgb(18, 30, 70)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawStars(g, W, H / 2, 140, 88);
                DrawMoon(g, W * 0.8f, H * 0.16f, 46, Color.FromArgb(240, 245, 255));

                DrawSydneyHarbour(g, W, H, isNight: true, isGameOver: false);
                DrawSydneyOperaAndBridge(g, W, H, isNight: true, isGameOver: false);
                DrawSydneyQuay(g, W, H, isNight: true, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_noite.png"));
            }

            // Game Over
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(32, 6, 15), Color.FromArgb(88, 16, 32)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawSydneyHarbour(g, W, H, isNight: true, isGameOver: true);
                DrawSydneyOperaAndBridge(g, W, H, isNight: true, isGameOver: true);
                DrawSydneyQuay(g, W, H, isNight: true, isGameOver: true);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_game_over.png"));
            }
        }

        // ==========================================
        // FASE 09: LONDRES (LONDON)
        // ==========================================
        public static void GeneratePhase09(string outDir)
        {
            // Day
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(70, 95, 125), Color.FromArgb(205, 210, 215)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawLondonThames(g, W, H, isNight: false, isGameOver: false);
                DrawLondonMonuments(g, W, H, isNight: false, isGameOver: false);
                DrawLondonEmbankment(g, W, H, isNight: false, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo.png"));
            }

            // Night
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(8, 14, 32), Color.FromArgb(24, 32, 55)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawStars(g, W, H / 2, 100, 99);
                DrawMoon(g, W * 0.76f, H * 0.16f, 44, Color.FromArgb(255, 240, 200));

                DrawLondonThames(g, W, H, isNight: true, isGameOver: false);
                DrawLondonMonuments(g, W, H, isNight: true, isGameOver: false);
                DrawLondonEmbankment(g, W, H, isNight: true, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_noite.png"));
            }

            // Game Over
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(32, 6, 12), Color.FromArgb(82, 18, 28)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawLondonThames(g, W, H, isNight: true, isGameOver: true);
                DrawLondonMonuments(g, W, H, isNight: true, isGameOver: true);
                DrawLondonEmbankment(g, W, H, isNight: true, isGameOver: true);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_game_over.png"));
            }
        }

        // ==========================================
        // FASE 10: PARIS (PARIS)
        // ==========================================
        public static void GeneratePhase10(string outDir)
        {
            // Day
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(50, 95, 150), Color.FromArgb(235, 185, 165)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawParisSeine(g, W, H, isNight: false, isGameOver: false);
                DrawParisMonuments(g, W, H, isNight: false, isGameOver: false);
                DrawParisBoulevard(g, W, H, isNight: false, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo.png"));
            }

            // Night (Ville Lumière)
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(10, 15, 38), Color.FromArgb(28, 25, 62)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawStars(g, W, H / 2, 130, 101);
                DrawMoon(g, W * 0.82f, H * 0.15f, 48, Color.FromArgb(255, 248, 220));

                DrawParisSeine(g, W, H, isNight: true, isGameOver: false);
                DrawParisMonuments(g, W, H, isNight: true, isGameOver: false);
                DrawParisBoulevard(g, W, H, isNight: true, isGameOver: false);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_noite.png"));
            }

            // Game Over
            using (var bmp = new Bitmap(W, H))
            using (var g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                using (var lgb = new LinearGradientBrush(new Point(0, 0), new Point(0, H), Color.FromArgb(34, 6, 16), Color.FromArgb(92, 16, 32)))
                    g.FillRectangle(lgb, 0, 0, W, H);

                DrawParisSeine(g, W, H, isNight: true, isGameOver: true);
                DrawParisMonuments(g, W, H, isNight: true, isGameOver: true);
                DrawParisBoulevard(g, W, H, isNight: true, isGameOver: true);

                SaveBmp(bmp, Path.Combine(outDir, "fundo_game_over.png"));
            }
        }

        // =========================================================================
        // PROCEDURAL ART UTILITIES (Periodic & Seamless Geometry)
        // =========================================================================
        private static void DrawStars(Graphics g, int w, int h, int count, int seed)
        {
            var rnd = new Random(seed);
            for (int i = 0; i < count; i++)
            {
                float sx = (float)(rnd.NextDouble() * w);
                float sy = (float)(rnd.NextDouble() * h);
                float sz = (float)(rnd.NextDouble() * 3.5 + 1.2);
                int alpha = rnd.Next(140, 255);
                using (var b = new SolidBrush(Color.FromArgb(alpha, 255, 255, 255)))
                {
                    g.FillEllipse(b, sx, sy, sz, sz);
                    if (sx < 60) g.FillEllipse(b, sx + w, sy, sz, sz);
                    if (sx > w - 60) g.FillEllipse(b, sx - w, sy, sz, sz);
                }
            }
        }

        private static void DrawMoon(Graphics g, float cx, float cy, float r, Color col)
        {
            using (var path = new GraphicsPath())
            {
                path.AddEllipse(cx - r * 2f, cy - r * 2f, r * 4f, r * 4f);
                using (var pgb = new PathGradientBrush(path))
                {
                    pgb.CenterColor = Color.FromArgb(60, col);
                    pgb.SurroundColors = new Color[] { Color.Transparent };
                    g.FillEllipse(pgb, cx - r * 2f, cy - r * 2f, r * 4f, r * 4f);
                }
            }
            using (var b = new SolidBrush(col))
                g.FillEllipse(b, cx - r, cy - r, r * 2, r * 2);
        }

        private static void DrawVolcanoes(Graphics g, int w, int h, Color colFar, Color colNear)
        {
            var ptsFar = new List<PointF>();
            ptsFar.Add(new PointF(0, h));
            for (int x = 0; x <= w; x += 16)
            {
                double t = (double)x / w * Math.PI * 2.0;
                double y = h * 0.48
                         - Math.Sin(t * 1.0) * 120.0
                         - Math.Cos(t * 2.0) * 75.0
                         - Math.Sin(t * 4.0) * 35.0;
                double distPopo = Math.Abs(x - w * 0.35);
                if (distPopo < 260)
                    y -= (260 - distPopo) * 0.85;
                ptsFar.Add(new PointF(x, (float)y));
            }
            ptsFar.Add(new PointF(w, h));
            using (var b = new SolidBrush(colFar))
                g.FillPolygon(b, ptsFar.ToArray());

            var ptsNear = new List<PointF>();
            ptsNear.Add(new PointF(0, h));
            for (int x = 0; x <= w; x += 16)
            {
                double t = (double)x / w * Math.PI * 2.0;
                double y = h * 0.58
                         - Math.Cos(t * 1.0) * 90.0
                         - Math.Sin(t * 3.0) * 45.0;
                ptsNear.Add(new PointF(x, (float)y));
            }
            ptsNear.Add(new PointF(w, h));
            using (var b = new SolidBrush(colNear))
                g.FillPolygon(b, ptsNear.ToArray());
        }

        private static void DrawMexicoFarSkyline(Graphics g, int w, int h, Color col)
        {
            using (var b = new SolidBrush(col))
            {
                for (int x = 40; x < w; x += 90)
                {
                    int bH = 140 + (int)(Math.Sin(x * 0.015) * 60 + Math.Cos(x * 0.03) * 40);
                    int bW = 60 + (x % 30);
                    g.FillRectangle(b, x, (float)(h * 0.62 - bH), bW, bH + 200);
                }
                float px = w * 0.72f;
                float py = h * 0.64f;
                PointF[] pyr = new PointF[] {
                    new PointF(px - 140, py),
                    new PointF(px - 90, py - 60),
                    new PointF(px - 60, py - 60),
                    new PointF(px - 40, py - 110),
                    new PointF(px + 40, py - 110),
                    new PointF(px + 60, py - 60),
                    new PointF(px + 90, py - 60),
                    new PointF(px + 140, py)
                };
                g.FillPolygon(b, pyr);
            }
        }

        private static void DrawMexicoMidground(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color wallCol = isGameOver ? Color.FromArgb(70, 20, 25) : (isNight ? Color.FromArgb(35, 32, 60) : Color.FromArgb(205, 135, 95));
            Color domeCol = isGameOver ? Color.FromArgb(90, 25, 30) : (isNight ? Color.FromArgb(195, 145, 55) : Color.FromArgb(240, 190, 75));
            Color winCol = isGameOver ? Color.FromArgb(220, 60, 50) : (isNight ? Color.FromArgb(255, 220, 110) : Color.FromArgb(60, 40, 45));

            using (var wallBrush = new SolidBrush(wallCol))
            using (var domeBrush = new SolidBrush(domeCol))
            using (var winBrush = new SolidBrush(winCol))
            {
                float bx = w * 0.22f;
                float by = h * 0.74f;
                g.FillRectangle(wallBrush, bx - 140, by - 160, 280, 180);
                g.FillPie(domeBrush, bx - 70, by - 260, 140, 140, 180, 180);
                g.FillPie(domeBrush, bx - 130, by - 200, 70, 70, 180, 180);
                g.FillPie(domeBrush, bx + 60, by - 200, 70, 70, 180, 180);
                for (int c = -110; c <= 110; c += 35)
                {
                    g.FillRectangle(winBrush, bx + c, by - 130, 18, 60);
                }

                float cx = w * 0.52f;
                float cy = h * 0.74f;
                g.FillRectangle(wallBrush, cx - 160, cy - 140, 320, 160);
                g.FillRectangle(wallBrush, cx - 150, cy - 250, 60, 120);
                g.FillRectangle(wallBrush, cx + 90, cy - 250, 60, 120);
                g.FillPolygon(domeBrush, new PointF[] { new PointF(cx - 155, cy - 250), new PointF(cx - 120, cy - 310), new PointF(cx - 85, cy - 250) });
                g.FillPolygon(domeBrush, new PointF[] { new PointF(cx + 85, cy - 250), new PointF(cx + 120, cy - 310), new PointF(cx + 155, cy - 250) });
                g.FillPie(domeBrush, cx - 50, cy - 210, 100, 100, 180, 180);

                float mx = w * 0.84f;
                float my = h * 0.74f;
                g.FillRectangle(wallBrush, mx - 90, my - 200, 45, 220);
                g.FillRectangle(wallBrush, mx + 45, my - 200, 45, 220);
                g.FillRectangle(wallBrush, mx - 90, my - 230, 180, 40);
                g.FillPie(domeBrush, mx - 65, my - 290, 130, 130, 180, 180);
            }
        }

        private static void DrawMexicoForeground(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color bldg1 = isGameOver ? Color.FromArgb(60, 15, 20) : (isNight ? Color.FromArgb(30, 24, 48) : Color.FromArgb(195, 80, 65));
            Color bldg2 = isGameOver ? Color.FromArgb(50, 12, 18) : (isNight ? Color.FromArgb(24, 20, 42) : Color.FromArgb(220, 165, 55));
            Color bldg3 = isGameOver ? Color.FromArgb(45, 10, 15) : (isNight ? Color.FromArgb(20, 18, 38) : Color.FromArgb(65, 115, 160));
            Color winCol = isGameOver ? Color.FromArgb(240, 70, 50) : (isNight ? Color.FromArgb(255, 225, 120) : Color.FromArgb(245, 240, 225));
            Color paveCol = isGameOver ? Color.FromArgb(35, 10, 15) : (isNight ? Color.FromArgb(22, 18, 35) : Color.FromArgb(135, 120, 110));

            using (var b1 = new SolidBrush(bldg1))
            using (var b2 = new SolidBrush(bldg2))
            using (var b3 = new SolidBrush(bldg3))
            using (var winB = new SolidBrush(winCol))
            using (var pavB = new SolidBrush(paveCol))
            {
                for (int x = 0; x < w; x += 220)
                {
                    Brush curB = (x % 3 == 0) ? b1 : ((x % 3 == 1) ? b2 : b3);
                    int bh = 220 + (x % 50);
                    g.FillRectangle(curB, x, h * 0.78f - bh, 222, bh + 100);
                    for (int r = 0; r < 3; r++)
                    {
                        for (int c = 20; c < 200; c += 45)
                        {
                            g.FillRectangle(winB, x + c, h * 0.78f - bh + 30 + r * 60, 24, 38);
                        }
                    }
                }

                g.FillRectangle(pavB, 0, h * 0.78f, w, h * 0.22f);

                Color jacaCol = isGameOver ? Color.FromArgb(75, 15, 30) : (isNight ? Color.FromArgb(55, 35, 80) : Color.FromArgb(145, 85, 195));
                using (var jacaB = new SolidBrush(jacaCol))
                {
                    for (int x = 90; x < w; x += 380)
                    {
                        g.FillEllipse(jacaB, x - 50, h * 0.78f - 180, 100, 120);
                        g.FillEllipse(jacaB, x - 70, h * 0.78f - 140, 80, 80);
                        g.FillEllipse(jacaB, x + 10, h * 0.78f - 140, 80, 80);
                    }
                }
            }
        }

        // =========================================================================
        // PROCEDURAL ART: HAVAÍ (HAWAII)
        // =========================================================================
        private static void DrawHawaiiMountains(Graphics g, int w, int h, Color colFar, Color colNear)
        {
            var ptsFar = new List<PointF>();
            ptsFar.Add(new PointF(0, h));
            for (int x = 0; x <= w; x += 16)
            {
                double t = (double)x / w * Math.PI * 2.0;
                double y = h * 0.44
                         - Math.Sin(t * 1.0) * 110.0
                         - Math.Cos(t * 3.0) * 60.0;
                double distCrater = Math.Abs(x - w * 0.45);
                if (distCrater < 160)
                    y += (160 - distCrater) * 0.45;
                ptsFar.Add(new PointF(x, (float)y));
            }
            ptsFar.Add(new PointF(w, h));
            using (var b = new SolidBrush(colFar))
                g.FillPolygon(b, ptsFar.ToArray());

            var ptsNear = new List<PointF>();
            ptsNear.Add(new PointF(0, h));
            for (int x = 0; x <= w; x += 16)
            {
                double t = (double)x / w * Math.PI * 2.0;
                double y = h * 0.54
                         - Math.Cos(t * 1.0) * 80.0
                         - Math.Sin(t * 2.0) * 45.0
                         - Math.Cos(t * 5.0) * 25.0;
                ptsNear.Add(new PointF(x, (float)y));
            }
            ptsNear.Add(new PointF(w, h));
            using (var b = new SolidBrush(colNear))
                g.FillPolygon(b, ptsNear.ToArray());
        }

        private static void DrawHawaiiOcean(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color oceanTop = isGameOver ? Color.FromArgb(45, 12, 18) : (isNight ? Color.FromArgb(10, 25, 55) : Color.FromArgb(30, 140, 180));
            Color oceanBot = isGameOver ? Color.FromArgb(70, 18, 25) : (isNight ? Color.FromArgb(15, 45, 80) : Color.FromArgb(45, 180, 205));

            using (var lgb = new LinearGradientBrush(new Point(0, (int)(h * 0.56)), new Point(0, (int)(h * 0.78)), oceanTop, oceanBot))
                g.FillRectangle(lgb, 0, (int)(h * 0.56), w, (int)(h * 0.22));

            Color foamCol = isGameOver ? Color.FromArgb(120, 40, 50) : (isNight ? Color.FromArgb(60, 110, 150) : Color.FromArgb(235, 255, 255));
            using (var foamPen = new Pen(foamCol, 2f))
            {
                for (int y = (int)(h * 0.60); y < (int)(h * 0.77); y += 28)
                {
                    for (int x = 0; x < w; x += 140)
                    {
                        g.DrawArc(foamPen, x + (y % 60), y, 90, 18, 0, 180);
                    }
                }
            }
        }

        private static void DrawHawaiiCoastline(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color sandCol = isGameOver ? Color.FromArgb(65, 22, 25) : (isNight ? Color.FromArgb(35, 30, 48) : Color.FromArgb(235, 205, 140));
            using (var sandB = new SolidBrush(sandCol))
                g.FillRectangle(sandB, 0, h * 0.76f, w, h * 0.24f);

            Color palmTrunk = isGameOver ? Color.FromArgb(45, 15, 18) : (isNight ? Color.FromArgb(20, 18, 28) : Color.FromArgb(105, 75, 50));
            Color palmLeaves = isGameOver ? Color.FromArgb(75, 20, 25) : (isNight ? Color.FromArgb(15, 38, 30) : Color.FromArgb(35, 125, 60));
            using (var trB = new SolidBrush(palmTrunk))
            using (var lvB = new SolidBrush(palmLeaves))
            {
                for (int x = 60; x < w; x += 280)
                {
                    float bx = x;
                    float by = h * 0.77f;
                    using (var path = new GraphicsPath())
                    {
                        path.AddBezier(bx, by, bx + 25, by - 100, bx - 15, by - 220, bx + 10, by - 320);
                        using (var pen = new Pen(trB, 18f))
                            g.DrawPath(pen, path);
                    }
                    float cx = bx + 10;
                    float cy = by - 320;
                    for (int a = 0; a < 360; a += 45)
                    {
                        double rad = a * Math.PI / 180.0;
                        float ex = cx + (float)(Math.Cos(rad) * 110);
                        float ey = cy + (float)(Math.Sin(rad) * 75);
                        g.FillEllipse(lvB, (cx + ex) / 2 - 30, (cy + ey) / 2 - 20, 60, 40);
                    }
                }
            }

            Color hutCol = isGameOver ? Color.FromArgb(50, 15, 20) : (isNight ? Color.FromArgb(25, 20, 32) : Color.FromArgb(140, 100, 65));
            Color thatchCol = isGameOver ? Color.FromArgb(70, 20, 25) : (isNight ? Color.FromArgb(38, 30, 42) : Color.FromArgb(190, 155, 95));
            using (var hutB = new SolidBrush(hutCol))
            using (var thB = new SolidBrush(thatchCol))
            {
                for (int x = 200; x < w; x += 520)
                {
                    float hx = x;
                    float hy = h * 0.76f;
                    g.FillRectangle(hutB, hx - 45, hy - 70, 90, 80);
                    g.FillPolygon(thB, new PointF[] { new PointF(hx - 70, hy - 65), new PointF(hx, hy - 145), new PointF(hx + 70, hy - 65) });

                    if (isNight || isGameOver)
                    {
                        float tx = hx + 95;
                        g.FillRectangle(hutB, tx - 3, hy - 90, 6, 95);
                        Color flameCol = isGameOver ? Color.FromArgb(255, 50, 30) : Color.FromArgb(255, 170, 40);
                        using (var flmB = new SolidBrush(flameCol))
                            g.FillEllipse(flmB, tx - 10, hy - 112, 20, 24);
                    }
                }
            }
        }

        // =========================================================================
        // PROCEDURAL ART: USHUAIA (FIM DO MUNDO)
        // =========================================================================
        private static void DrawGlacialMountains(Graphics g, int w, int h, Color colBase, Color colSnow)
        {
            var pts = new List<PointF>();
            pts.Add(new PointF(0, h));
            for (int x = 0; x <= w; x += 16)
            {
                double t = (double)x / w * Math.PI * 2.0;
                double y = h * 0.42
                         - Math.Sin(t * 1.0) * 130.0
                         - Math.Cos(t * 2.0) * 85.0
                         - Math.Sin(t * 5.0) * 45.0;
                pts.Add(new PointF(x, (float)y));
            }
            pts.Add(new PointF(w, h));
            using (var b = new SolidBrush(colBase))
                g.FillPolygon(b, pts.ToArray());

            using (var snowB = new SolidBrush(colSnow))
            {
                for (int x = 0; x <= w; x += 80)
                {
                    double t = (double)x / w * Math.PI * 2.0;
                    double y = h * 0.42
                             - Math.Sin(t * 1.0) * 130.0
                             - Math.Cos(t * 2.0) * 85.0
                             - Math.Sin(t * 5.0) * 45.0;
                    PointF[] peak = new PointF[] {
                        new PointF(x - 45, (float)y + 65),
                        new PointF(x, (float)y),
                        new PointF(x + 45, (float)y + 65)
                    };
                    g.FillPolygon(snowB, peak);
                }
            }
        }

        private static void DrawAuroraAustralis(Graphics g, int w, int maxH)
        {
            var pts = new List<PointF>();
            for (int x = 0; x <= w; x += 32)
            {
                double t = (double)x / w * Math.PI * 2.0;
                double y = maxH * 0.45 + Math.Sin(t * 3.0) * 55.0 + Math.Cos(t * 2.0) * 35.0;
                pts.Add(new PointF(x, (float)y));
            }
            using (var pen1 = new Pen(Color.FromArgb(90, 80, 245, 160), 45f))
                g.DrawLines(pen1, pts.ToArray());
            using (var pen2 = new Pen(Color.FromArgb(70, 185, 80, 245), 30f))
                g.DrawLines(pen2, pts.ToArray());
        }

        private static void DrawUshuaiaChannel(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color chanTop = isGameOver ? Color.FromArgb(40, 15, 25) : (isNight ? Color.FromArgb(12, 25, 48) : Color.FromArgb(65, 110, 145));
            Color chanBot = isGameOver ? Color.FromArgb(55, 18, 30) : (isNight ? Color.FromArgb(18, 38, 65) : Color.FromArgb(85, 135, 175));

            using (var lgb = new LinearGradientBrush(new Point(0, (int)(h * 0.52)), new Point(0, (int)(h * 0.74)), chanTop, chanBot))
                g.FillRectangle(lgb, 0, (int)(h * 0.52), w, (int)(h * 0.22));

            Color iceCol = isGameOver ? Color.FromArgb(90, 35, 45) : (isNight ? Color.FromArgb(60, 95, 130) : Color.FromArgb(225, 245, 255));
            using (var iceB = new SolidBrush(iceCol))
            {
                for (int x = 80; x < w; x += 220)
                {
                    g.FillPolygon(iceB, new PointF[] {
                        new PointF(x, h * 0.65f),
                        new PointF(x + 55, h * 0.64f),
                        new PointF(x + 85, h * 0.67f),
                        new PointF(x + 30, h * 0.68f)
                    });
                }
            }

            float lx = w * 0.48f;
            float ly = h * 0.62f;
            using (var rockB = new SolidBrush(Color.FromArgb(55, 50, 60)))
                g.FillEllipse(rockB, lx - 70, ly, 140, 45);

            Color redBand = isGameOver ? Color.FromArgb(160, 25, 30) : Color.FromArgb(220, 45, 45);
            Color whtBand = isGameOver ? Color.FromArgb(120, 80, 90) : Color.FromArgb(245, 245, 250);
            using (var rB = new SolidBrush(redBand))
            using (var wB = new SolidBrush(whtBand))
            {
                g.FillRectangle(rB, lx - 22, ly - 130, 44, 45);
                g.FillRectangle(wB, lx - 20, ly - 85, 40, 45);
                g.FillRectangle(rB, lx - 22, ly - 40, 44, 45);
                g.FillRectangle(wB, lx - 16, ly - 160, 32, 30);
                g.FillPolygon(rB, new PointF[] { new PointF(lx - 24, ly - 160), new PointF(lx, ly - 185), new PointF(lx + 24, ly - 160) });

                if (isNight || isGameOver)
                {
                    using (var beamB = new SolidBrush(Color.FromArgb(85, 255, 245, 180)))
                    {
                        PointF[] beam = new PointF[] {
                            new PointF(lx, ly - 145),
                            new PointF(lx + 380, ly - 210),
                            new PointF(lx + 380, ly - 90)
                        };
                        g.FillPolygon(beamB, beam);
                    }
                }
            }
        }

        private static void DrawUshuaiaForeground(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color pierCol = isGameOver ? Color.FromArgb(55, 18, 25) : (isNight ? Color.FromArgb(28, 24, 38) : Color.FromArgb(115, 90, 75));
            Color snowCol = isGameOver ? Color.FromArgb(85, 30, 40) : (isNight ? Color.FromArgb(55, 75, 105) : Color.FromArgb(235, 245, 255));
            using (var pierB = new SolidBrush(pierCol))
            using (var snowB = new SolidBrush(snowCol))
            {
                g.FillRectangle(pierB, 0, h * 0.74f, w, h * 0.26f);
                for (int x = 0; x < w; x += 110)
                {
                    g.FillEllipse(snowB, x, h * 0.74f - 8, 90, 20);
                }
                Color roofCol = isGameOver ? Color.FromArgb(70, 20, 25) : (isNight ? Color.FromArgb(35, 30, 50) : Color.FromArgb(175, 60, 50));
                using (var roofB = new SolidBrush(roofCol))
                {
                    for (int x = 30; x < w; x += 320)
                    {
                        float cx = x;
                        float cy = h * 0.74f;
                        g.FillRectangle(pierB, cx - 50, cy - 80, 100, 85);
                        g.FillPolygon(roofB, new PointF[] { new PointF(cx - 65, cy - 75), new PointF(cx, cy - 145), new PointF(cx + 65, cy - 75) });
                        g.FillPolygon(snowB, new PointF[] { new PointF(cx - 65, cy - 75), new PointF(cx, cy - 145), new PointF(cx - 20, cy - 110) });
                    }
                }
            }
        }

        // =========================================================================
        // PROCEDURAL ART: LUANDA (ANGOLA)
        // =========================================================================
        private static void DrawLuandaBay(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color bayTop = isGameOver ? Color.FromArgb(42, 12, 16) : (isNight ? Color.FromArgb(14, 18, 42) : Color.FromArgb(75, 95, 160));
            Color bayBot = isGameOver ? Color.FromArgb(68, 18, 24) : (isNight ? Color.FromArgb(22, 28, 65) : Color.FromArgb(195, 120, 90));

            using (var lgb = new LinearGradientBrush(new Point(0, (int)(h * 0.54)), new Point(0, (int)(h * 0.76)), bayTop, bayBot))
                g.FillRectangle(lgb, 0, (int)(h * 0.54), w, (int)(h * 0.22));
        }

        private static void DrawLuandaFortressAndSkyline(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            float fx = w * 0.28f;
            float fy = h * 0.75f;
            Color fortHill = isGameOver ? Color.FromArgb(50, 15, 20) : (isNight ? Color.FromArgb(25, 22, 38) : Color.FromArgb(140, 105, 80));
            Color fortWall = isGameOver ? Color.FromArgb(65, 18, 22) : (isNight ? Color.FromArgb(35, 30, 48) : Color.FromArgb(195, 160, 125));

            using (var hillB = new SolidBrush(fortHill))
            using (var wallB = new SolidBrush(fortWall))
            {
                g.FillPie(hillB, fx - 220, fy - 180, 440, 360, 180, 180);
                g.FillRectangle(wallB, fx - 160, fy - 190, 320, 75);
                for (int b = -150; b <= 150; b += 25)
                    g.FillRectangle(wallB, fx + b, fy - 210, 15, 25);
                g.FillEllipse(wallB, fx - 175, fy - 215, 36, 45);
                g.FillEllipse(wallB, fx + 140, fy - 215, 36, 45);
            }

            Color bldgCol = isGameOver ? Color.FromArgb(55, 14, 20) : (isNight ? Color.FromArgb(28, 32, 60) : Color.FromArgb(120, 145, 175));
            Color winCol = isGameOver ? Color.FromArgb(220, 60, 45) : (isNight ? Color.FromArgb(255, 215, 100) : Color.FromArgb(235, 245, 255));
            using (var bldgB = new SolidBrush(bldgCol))
            using (var winB = new SolidBrush(winCol))
            {
                for (int bx = (int)(w * 0.60); bx < (int)(w * 0.92); bx += 75)
                {
                    int bh = 180 + (bx % 110);
                    g.FillRectangle(bldgB, bx, fy - bh, 65, bh);
                    for (int wy = (int)(fy - bh + 25); wy < fy - 20; wy += 35)
                        g.FillRectangle(winB, bx + 12, wy, 40, 16);
                }
            }
        }

        private static void DrawLuandaPromenade(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color promCol = isGameOver ? Color.FromArgb(42, 12, 18) : (isNight ? Color.FromArgb(22, 18, 32) : Color.FromArgb(200, 175, 150));
            using (var promB = new SolidBrush(promCol))
                g.FillRectangle(promB, 0, h * 0.75f, w, h * 0.25f);

            Color baobabTrunk = isGameOver ? Color.FromArgb(48, 15, 20) : (isNight ? Color.FromArgb(26, 20, 30) : Color.FromArgb(110, 80, 65));
            Color baobabLeaves = isGameOver ? Color.FromArgb(68, 18, 22) : (isNight ? Color.FromArgb(18, 35, 28) : Color.FromArgb(55, 120, 65));
            using (var trB = new SolidBrush(baobabTrunk))
            using (var lvB = new SolidBrush(baobabLeaves))
            {
                for (int x = 120; x < w; x += 420)
                {
                    float bx = x;
                    float by = h * 0.76f;
                    g.FillRectangle(trB, bx - 35, by - 160, 70, 165);
                    g.FillEllipse(trB, bx - 55, by - 60, 110, 70);
                    g.FillEllipse(lvB, bx - 85, by - 240, 95, 75);
                    g.FillEllipse(lvB, bx - 20, by - 270, 110, 85);
                    g.FillEllipse(lvB, bx + 25, by - 230, 85, 70);
                }

                for (int x = 280; x < w; x += 420)
                {
                    float px = x;
                    float py = h * 0.76f;
                    g.FillRectangle(trB, px - 6, py - 260, 12, 265);
                    for (int a = 0; a < 360; a += 45)
                    {
                        double rad = a * Math.PI / 180.0;
                        float ex = px + (float)(Math.Cos(rad) * 75);
                        float ey = (py - 260) + (float)(Math.Sin(rad) * 50);
                        g.FillEllipse(lvB, (px + ex) / 2 - 20, (py - 260 + ey) / 2 - 14, 40, 28);
                    }
                }
            }
        }

        // =========================================================================
        // PROCEDURAL ART: SIDNEY (SYDNEY)
        // =========================================================================
        private static void DrawSydneyHarbour(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color hTop = isGameOver ? Color.FromArgb(38, 10, 16) : (isNight ? Color.FromArgb(8, 16, 42) : Color.FromArgb(40, 95, 175));
            Color hBot = isGameOver ? Color.FromArgb(58, 15, 24) : (isNight ? Color.FromArgb(14, 28, 68) : Color.FromArgb(65, 140, 215));

            using (var lgb = new LinearGradientBrush(new Point(0, (int)(h * 0.52)), new Point(0, (int)(h * 0.75)), hTop, hBot))
                g.FillRectangle(lgb, 0, (int)(h * 0.52), w, (int)(h * 0.23));
        }

        private static void DrawSydneyOperaAndBridge(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            float bx = w * 0.28f;
            float by = h * 0.74f;
            Color brCol = isGameOver ? Color.FromArgb(65, 18, 25) : (isNight ? Color.FromArgb(35, 45, 75) : Color.FromArgb(95, 105, 115));
            using (var brPen = new Pen(brCol, 12f))
            using (var pylB = new SolidBrush(Color.FromArgb(135, 130, 125)))
            {
                g.FillRectangle(pylB, bx - 260, by - 190, 45, 200);
                g.FillRectangle(pylB, bx + 215, by - 190, 45, 200);
                g.DrawArc(brPen, bx - 240, by - 280, 480, 340, 180, 180);
                g.FillRectangle(new SolidBrush(brCol), bx - 260, by - 110, 520, 18);
            }

            float ox = w * 0.68f;
            float oy = h * 0.74f;
            Color podiumCol = isGameOver ? Color.FromArgb(50, 15, 20) : (isNight ? Color.FromArgb(28, 25, 42) : Color.FromArgb(185, 175, 160));
            Color sailCol = isGameOver ? Color.FromArgb(95, 28, 35) : (isNight ? Color.FromArgb(220, 235, 255) : Color.FromArgb(245, 248, 252));

            using (var podB = new SolidBrush(podiumCol))
            using (var sailB = new SolidBrush(sailCol))
            {
                g.FillRectangle(podB, ox - 240, oy - 60, 480, 70);

                PointF[][] shells = new PointF[][] {
                    new PointF[] { new PointF(ox - 180, oy - 60), new PointF(ox - 90, oy - 230), new PointF(ox - 10, oy - 60) },
                    new PointF[] { new PointF(ox - 90, oy - 60), new PointF(ox - 20, oy - 190), new PointF(ox + 50, oy - 60) },
                    new PointF[] { new PointF(ox + 10, oy - 60), new PointF(ox + 90, oy - 220), new PointF(ox + 160, oy - 60) },
                    new PointF[] { new PointF(ox + 90, oy - 60), new PointF(ox + 150, oy - 180), new PointF(ox + 210, oy - 60) }
                };
                foreach (var shell in shells)
                {
                    g.FillPolygon(sailB, shell);
                }
            }
        }

        private static void DrawSydneyQuay(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color quayCol = isGameOver ? Color.FromArgb(42, 12, 18) : (isNight ? Color.FromArgb(20, 22, 38) : Color.FromArgb(165, 160, 150));
            using (var qB = new SolidBrush(quayCol))
                g.FillRectangle(qB, 0, h * 0.75f, w, h * 0.25f);
        }

        // =========================================================================
        // PROCEDURAL ART: LONDRES (LONDON)
        // =========================================================================
        private static void DrawLondonThames(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color tTop = isGameOver ? Color.FromArgb(36, 10, 14) : (isNight ? Color.FromArgb(10, 16, 35) : Color.FromArgb(70, 85, 105));
            Color tBot = isGameOver ? Color.FromArgb(52, 14, 20) : (isNight ? Color.FromArgb(18, 25, 52) : Color.FromArgb(95, 110, 130));

            using (var lgb = new LinearGradientBrush(new Point(0, (int)(h * 0.56)), new Point(0, (int)(h * 0.76)), tTop, tBot))
                g.FillRectangle(lgb, 0, (int)(h * 0.56), w, (int)(h * 0.20));
        }

        private static void DrawLondonMonuments(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            float by = h * 0.75f;
            Color stonCol = isGameOver ? Color.FromArgb(58, 16, 22) : (isNight ? Color.FromArgb(28, 30, 48) : Color.FromArgb(170, 155, 135));
            Color roofCol = isGameOver ? Color.FromArgb(75, 20, 26) : (isNight ? Color.FromArgb(35, 42, 65) : Color.FromArgb(85, 105, 115));
            Color clockCol = isGameOver ? Color.FromArgb(220, 60, 40) : (isNight ? Color.FromArgb(255, 225, 120) : Color.FromArgb(245, 240, 210));

            using (var stB = new SolidBrush(stonCol))
            using (var rfB = new SolidBrush(roofCol))
            using (var ckB = new SolidBrush(clockCol))
            {
                // 1. Elizabeth Tower (Big Ben) & Palace of Westminster (x = W * 0.24)
                float bx = w * 0.24f;
                g.FillRectangle(stB, bx - 180, by - 120, 360, 130);
                for (int sp = -170; sp <= 170; sp += 30)
                    g.FillPolygon(rfB, new PointF[] { new PointF(bx + sp - 10, by - 120), new PointF(bx + sp, by - 150), new PointF(bx + sp + 10, by - 120) });
                g.FillRectangle(stB, bx - 35, by - 310, 70, 320);
                g.FillEllipse(ckB, bx - 22, by - 265, 44, 44);
                g.FillPolygon(rfB, new PointF[] { new PointF(bx - 38, by - 310), new PointF(bx, by - 390), new PointF(bx + 38, by - 310) });

                // 2. London Eye (x = W * 0.54)
                float ex = w * 0.54f;
                float ey = by - 130;
                float er = 120f;
                using (var eyePen = new Pen(Color.FromArgb(160, 165, 180), 6f))
                {
                    g.DrawEllipse(eyePen, ex - er, ey - er, er * 2, er * 2);
                    g.DrawLine(eyePen, ex - 60, by, ex, ey);
                    g.DrawLine(eyePen, ex + 60, by, ex, ey);
                }

                // 3. Tower Bridge (x = W * 0.82)
                float tx = w * 0.82f;
                g.FillRectangle(stB, tx - 110, by - 240, 55, 250);
                g.FillRectangle(stB, tx + 55, by - 240, 55, 250);
                g.FillPolygon(rfB, new PointF[] { new PointF(tx - 115, by - 240), new PointF(tx - 82, by - 290), new PointF(tx - 50, by - 240) });
                g.FillPolygon(rfB, new PointF[] { new PointF(tx + 50, by - 240), new PointF(tx + 82, by - 290), new PointF(tx + 115, by - 240) });
                g.FillRectangle(stB, tx - 60, by - 215, 120, 16);
                g.FillRectangle(stB, tx - 130, by - 70, 260, 20);
            }
        }

        private static void DrawLondonEmbankment(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color embCol = isGameOver ? Color.FromArgb(38, 12, 16) : (isNight ? Color.FromArgb(18, 20, 32) : Color.FromArgb(145, 140, 135));
            using (var embB = new SolidBrush(embCol))
                g.FillRectangle(embB, 0, h * 0.76f, w, h * 0.24f);

            Color busCol = isGameOver ? Color.FromArgb(140, 25, 30) : Color.FromArgb(205, 35, 40);
            Color winCol = isGameOver ? Color.FromArgb(60, 15, 20) : (isNight ? Color.FromArgb(255, 230, 120) : Color.FromArgb(230, 240, 250));
            using (var busB = new SolidBrush(busCol))
            using (var winB = new SolidBrush(winCol))
            {
                for (int x = 90; x < w; x += 550)
                {
                    g.FillRectangle(busB, x, h * 0.76f - 75, 30, 75);
                    g.FillPie(busB, x, h * 0.76f - 88, 30, 26, 180, 180);
                    g.FillRectangle(winB, x + 6, h * 0.76f - 65, 18, 48);
                }

                float bx = w * 0.42f;
                float by = h * 0.76f;
                g.FillRectangle(busB, bx, by - 90, 150, 92);
                for (int c = 12; c < 135; c += 28)
                {
                    g.FillRectangle(winB, bx + c, by - 80, 20, 25);
                    g.FillRectangle(winB, bx + c, by - 45, 20, 25);
                }
            }
        }

        // =========================================================================
        // PROCEDURAL ART: PARIS (PARIS)
        // =========================================================================
        private static void DrawParisSeine(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color sTop = isGameOver ? Color.FromArgb(38, 10, 16) : (isNight ? Color.FromArgb(12, 18, 45) : Color.FromArgb(65, 90, 135));
            Color sBot = isGameOver ? Color.FromArgb(56, 15, 22) : (isNight ? Color.FromArgb(20, 26, 62) : Color.FromArgb(125, 145, 175));

            using (var lgb = new LinearGradientBrush(new Point(0, (int)(h * 0.55)), new Point(0, (int)(h * 0.75)), sTop, sBot))
                g.FillRectangle(lgb, 0, (int)(h * 0.55), w, (int)(h * 0.20));
        }

        private static void DrawParisMonuments(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            float by = h * 0.75f;
            Color stoneCol = isGameOver ? Color.FromArgb(58, 16, 22) : (isNight ? Color.FromArgb(28, 25, 45) : Color.FromArgb(210, 195, 175));
            Color eiffelCol = isGameOver ? Color.FromArgb(85, 20, 28) : (isNight ? Color.FromArgb(245, 205, 90) : Color.FromArgb(125, 110, 95));

            using (var stB = new SolidBrush(stoneCol))
            using (var efB = new SolidBrush(eiffelCol))
            using (var efPen = new Pen(efB, 8f))
            {
                // 1. Arc de Triomphe (x = W * 0.22)
                float ax = w * 0.22f;
                g.FillRectangle(stB, ax - 75, by - 160, 150, 165);
                using (var cutB = new SolidBrush(Color.FromArgb(40, 30, 50)))
                {
                    g.FillRectangle(cutB, ax - 32, by - 95, 64, 100);
                    g.FillPie(cutB, ax - 32, by - 127, 64, 64, 180, 180);
                }

                // 2. Eiffel Tower (Tour Eiffel) (x = W * 0.52)
                float ex = w * 0.52f;
                g.DrawLine(efPen, ex - 110, by, ex - 45, by - 140);
                g.DrawLine(efPen, ex + 110, by, ex + 45, by - 140);
                g.DrawArc(efPen, ex - 65, by - 90, 130, 90, 180, 180);
                g.FillRectangle(efB, ex - 55, by - 145, 110, 16);
                g.DrawLine(efPen, ex - 45, by - 145, ex - 25, by - 260);
                g.DrawLine(efPen, ex + 45, by - 145, ex + 25, by - 260);
                g.FillRectangle(efB, ex - 32, by - 265, 64, 14);
                g.DrawLine(efPen, ex - 25, by - 265, ex, by - 440);
                g.DrawLine(efPen, ex + 25, by - 265, ex, by - 440);
                g.DrawLine(efPen, ex, by - 440, ex, by - 480);

                if (isNight || isGameOver)
                {
                    using (var bcnB = new SolidBrush(Color.FromArgb(70, 255, 245, 170)))
                    {
                        PointF[] bcn = new PointF[] {
                            new PointF(ex, by - 480),
                            new PointF(ex + 450, by - 560),
                            new PointF(ex + 450, by - 400)
                        };
                        g.FillPolygon(bcnB, bcn);
                    }
                }

                // 3. Notre-Dame Cathedral (x = W * 0.82)
                float nx = w * 0.82f;
                g.FillRectangle(stB, nx - 90, by - 160, 180, 165);
                g.FillRectangle(stB, nx - 85, by - 230, 55, 80);
                g.FillRectangle(stB, nx + 30, by - 230, 55, 80);
                Color roseCol = isGameOver ? Color.FromArgb(200, 50, 40) : (isNight ? Color.FromArgb(255, 210, 120) : Color.FromArgb(145, 165, 195));
                using (var roseB = new SolidBrush(roseCol))
                    g.FillEllipse(roseB, nx - 28, by - 135, 56, 56);
            }
        }

        private static void DrawParisBoulevard(Graphics g, int w, int h, bool isNight, bool isGameOver)
        {
            Color boulCol = isGameOver ? Color.FromArgb(38, 12, 16) : (isNight ? Color.FromArgb(18, 20, 32) : Color.FromArgb(175, 165, 150));
            Color zincCol = isGameOver ? Color.FromArgb(50, 15, 20) : (isNight ? Color.FromArgb(30, 35, 55) : Color.FromArgb(115, 130, 145));
            Color creamCol = isGameOver ? Color.FromArgb(58, 18, 22) : (isNight ? Color.FromArgb(26, 24, 40) : Color.FromArgb(225, 215, 195));

            using (var bB = new SolidBrush(boulCol))
            using (var zB = new SolidBrush(zincCol))
            using (var cB = new SolidBrush(creamCol))
            {
                for (int x = 0; x < w; x += 260)
                {
                    float bx = x;
                    float by = h * 0.75f;
                    g.FillRectangle(cB, bx, by - 140, 262, 150);
                    g.FillPolygon(zB, new PointF[] {
                        new PointF(bx - 10, by - 140),
                        new PointF(bx + 30, by - 200),
                        new PointF(bx + 230, by - 200),
                        new PointF(bx + 270, by - 140)
                    });
                    for (int cp = 45; cp < 220; cp += 35)
                        g.FillRectangle(zB, bx + cp, by - 225, 12, 28);
                }

                g.FillRectangle(bB, 0, h * 0.75f, w, h * 0.25f);
            }
        }
    }
}

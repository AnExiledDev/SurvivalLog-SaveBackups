using SaveBackups.Core;
using Xunit;

namespace SaveBackups.Tests;

/// <summary>page.js in a fake browser: what the window shows for the plugin's JSON, and what its buttons send.</summary>
public sealed class PageScriptTests
{
    private static readonly Dictionary<string, string> AllOn = new[] { "OnMorning", "BeforeExpedition", "BeforeWave", "BeforeRebirth", "AtEnding", "OnQuit", "OnTimer", "BeforeModUpdates" }
        .ToDictionary(id => "Backups." + id, _ => "true");

    private static RunView Save(string stem, string name, int day = 5) =>
        new(stem + ".bytes", name, new Progress(1, day, 600), "Role", "1h", "Loop", "", "Normal", "Day", false, false);

    private static Screen Screen(IReadOnlyList<BackupMeta>? backups = null, IReadOnlyList<RunView>? runs = null) =>
        new(runs ?? new[] { Save("Save_A", "Alice"), Save("Save_B", "Bob") },
            backups ?? new[] { Make.Backup(BackupKind.Morning, 1), Make.Backup(BackupKind.Manual, 2) },
            new Dictionary<string, DateTime>(), "/b", "None", false, "1.2.25438") { Settings = AllOn, NowUtc = Make.Start.AddDays(1) };

    private static PageScript Opened(Screen? screen = null)
    {
        var page = new PageScript();

        page.Open(screen ?? Screen());
        page.Click("run", "Save_A");
        page.Take();

        return page;
    }

    [Fact]
    public void The_window_lists_every_save_and_the_picked_saves_backups()
    {
        var page = Opened();

        Assert.Equal(2, page.Count("run"));
        Assert.Equal(3, page.Count("pt"));
        Assert.Contains("Made by you", page.Seen);
    }

    [Fact]
    public void Picking_another_save_asks_for_its_details()
    {
        var page = Opened();

        page.Click("run", "Save_B");

        Assert.Equal(new PageCommand[] { new PageCommand.Detail("Save_B") }, page.Take());
    }

    [Fact]
    public void Search_leaves_only_the_saves_that_match()
    {
        var page = Opened();

        page.Type("query", "bob");

        Assert.Equal(1, page.Count("run"));

        page.Type("query", "");

        Assert.Equal(2, page.Count("run"));
    }

    [Fact]
    public void Backup_filters_show_only_that_kind()
    {
        var page = Opened();

        page.Click("bkfilter", "auto");

        Assert.Contains("Morning", page.Seen);
        Assert.Equal("1", page.Text("panelButtons('pt').filter(function (n) { return /-(Morning|Manual)$/.test(n.getAttribute('data-arg')); }).length"));
    }

    [Fact]
    public void Back_up_now_takes_no_second_click_until_the_plugin_answers()
    {
        var page = Opened();

        page.Click("backup");
        page.Click("backup");

        Assert.Equal(new PageCommand[] { new PageCommand.BackUp("Save_A") }, page.Take());

        page.Call("done");
        page.Click("backup");

        Assert.Single(page.Take());
    }

    [Fact]
    public void Deleting_a_save_asks_first()
    {
        var page = Opened();

        page.Click("delrun");

        Assert.Empty(page.Take());
        Assert.Contains("Delete this save?", page.Seen);
        Assert.DoesNotContain("native code", page.Seen);

        page.Click("confirm");

        Assert.Equal(new PageCommand[] { new PageCommand.DeleteSave("Save_A") }, page.Take());
    }

    [Theory]
    [InlineData("1")]
    [InlineData("0")]
    public void Restoring_makes_a_new_save_or_replaces_this_one_as_picked(string asNew)
    {
        var backup = Make.Backup(BackupKind.Manual, 2);
        var page = Opened(Screen(backups: new[] { backup }));

        page.Click("pt", backup.Id);
        page.Click("restore");
        page.Click("asnew", asNew);

        Assert.Empty(page.Take());

        page.Click("dorestore");

        PageCommand expected = asNew == "1" ? new PageCommand.CopyAsNew("Save_A", backup.Id) : new PageCommand.Restore("Save_A", backup.Id);

        Assert.Equal(new[] { expected }, page.Take());
    }

    [Fact]
    public void The_save_being_played_is_never_replaced()
    {
        var backup = Make.Backup(BackupKind.Manual, 2);
        var page = Opened(Screen(backups: new[] { backup }) with { InRunStem = "Save_A" });

        page.Click("pt", backup.Id);
        page.Click("restore");
        page.Click("dorestore");

        Assert.Equal(new PageCommand[] { new PageCommand.CopyAsNew("Save_A", backup.Id) }, page.Take());
    }

    [Fact]
    public void Esc_closes_the_dialog_before_the_window()
    {
        var page = Opened();

        page.Click("delrun");
        page.Call("escape");

        Assert.DoesNotContain("Delete this save?", page.Seen);
        Assert.Empty(page.Take());

        page.Call("escape");

        Assert.Equal(new PageCommand[] { new PageCommand.Close() }, page.Take());
    }

    [Fact]
    public void A_save_is_warned_about_only_when_every_automatic_backup_is_off()
    {
        const string warning = "Every automatic backup is turned off";
        var off = AllOn.ToDictionary(pair => pair.Key, _ => "false");
        var one = new Dictionary<string, string>(off) { ["Backups.OnQuit"] = "true" };

        Assert.DoesNotContain(warning, Opened(Screen() with { Settings = one }).Seen);

        var page = Opened(Screen() with { Settings = off });

        Assert.Contains(warning, page.Seen);

        page.Click("autoset");

        Assert.Contains("When to back up", page.Seen);
    }

    [Fact]
    public void A_new_backup_shows_up_without_losing_the_picked_save()
    {
        var page = Opened();

        page.Show(Screen(new[] { Make.Backup(BackupKind.Morning, 1), Make.Backup(BackupKind.Manual, 2), Make.Backup(BackupKind.Quit, 3) }));

        Assert.Equal(4, page.Count("pt"));
    }

    [Fact]
    public void Names_are_shown_as_text()
    {
        var page = Opened(Screen(runs: new[] { Save("Save_A", "<b>Al</b> & {0}") }));

        Assert.Contains("<b>Al</b> & {0}", page.Seen);

        page.Click("delrun");

        Assert.Contains("<b>Al</b> & {0} ", page.Seen);
    }

    [Fact]
    public void Without_saves_the_window_says_so()
    {
        var page = new PageScript();

        page.Open(Screen(Array.Empty<BackupMeta>(), Array.Empty<RunView>()));

        Assert.Contains("No saves yet.", page.Seen);
    }
}

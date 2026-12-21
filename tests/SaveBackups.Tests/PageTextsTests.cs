using System.Text.RegularExpressions;
using SaveBackups.Core;
using Xunit;

namespace SaveBackups.Tests;

/// <summary>
/// page.js reads every word by name from PageTexts. A name the plugin does not send shows on screen as the bare name,
/// so these check the two files agree.
/// </summary>
public class PageTextsTests
{
    private static readonly string Page = ReadPage();
    private static readonly HashSet<string> Lines = PageTexts.Lines.Select(line => line.Name).ToHashSet();
    private static readonly HashSet<string> Counts = PageTexts.Counts.Select(count => count.Name).ToHashSet();

    [Fact]
    public void Every_word_the_page_asks_for_by_name_is_sent()
    {
        var missing = LineNamesCalled().Where(name => !Lines.Contains(name))
            .Concat(CountNamesCalled().Where(name => !Counts.Contains(name)).Select(name => name + " (count)"))
            .Distinct()
            .ToArray();

        Assert.True(missing.Length == 0, "page.js asks for words PageTexts does not send: " + string.Join(", ", missing));
    }

    [Fact]
    public void Every_entry_of_the_lists_the_page_names_words_from_has_its_word()
    {
        var missing = ListNames().Where(name => !Lines.Contains(name)).ToArray();

        Assert.True(missing.Length == 0, "PageTexts has no word for: " + string.Join(", ", missing));
    }

    [Fact]
    public void Every_kind_of_backup_has_a_name()
    {
        var kinds = Enum.GetValues<BackupKind>().Select(BackupKinds.Id).Concat(new[] { "now", "snap", "round" });

        Assert.All(kinds, kind => Assert.Contains("kinds." + kind, Lines));
    }

    [Fact]
    public void Every_word_sent_is_one_the_page_uses()
    {
        var used = LineNamesCalled().Concat(CountNamesCalled()).Concat(ListNames()).Concat(QuotedOnPage()).ToHashSet();
        var unused = Lines.Concat(Counts)
            .Where(name => !used.Contains(name) && !(name.EndsWith(".hint") && used.Contains(name[..^".hint".Length])))
            .ToArray();

        Assert.True(unused.Length == 0, "PageTexts sends words page.js never shows: " + string.Join(", ", unused));
    }

    [Fact]
    public void A_count_line_has_the_count_in_both_forms_of_both_languages()
    {
        Assert.All(PageTexts.Counts, count =>
        {
            Assert.Contains("{0}", count.Counted.Many.En);
            Assert.Contains("{0}", count.Counted.Many.Zh);

            // Two lines read "Your save" and "its backup" for one, so they say the count only when there are more.
            if (count.Name is not ("footOk" or "deleteSave"))
            {
                Assert.Contains("{0}", count.Counted.One.En);
                Assert.Contains("{0}", count.Counted.One.Zh);
            }
        });
    }

    // t('name'), word('name'), lab('name'), hintOf('name'), htmlLine('name'), tf('group', 'key') and the names the
    // settings rows hand to lab.
    private static IEnumerable<string> LineNamesCalled() =>
        Matches(@"\b(?:t|word|lab|hintOf|htmlLine)\('([^']+)'\s*[,)]")
            .Concat(Regex.Matches(Page, @"\btf\('(\w+)', '(\w+)'\)").Select(m => m.Groups[1].Value + "." + m.Groups[2].Value))
            .Concat(Matches(@"\bpathRow\('[\w.]+', '(\w+)'"))
            .Concat(Matches(@"\['[A-Z]\w*\.\w+', '(\w+)'\]"));

    private static IEnumerable<string> CountNamesCalled() => Matches(@"\b(?:counted|countHtml)\('([^']+)'\s*[,)]");

    // The words the page names with a list entry, such as tf('sorts', key) for every entry of SORTS.
    private static IEnumerable<string> ListNames() =>
        Prefixed("sorts", Strings("SORTS"))
            .Concat(Prefixed("filters", Strings("FILTERS")))
            .Concat(Prefixed("bkFilter", Strings("BACKUP_FILTERS")))
            .Concat(Prefixed("st", Strings("METERS").Concat(Strings("TILES"))))
            .Concat(Prefixed("trig", Regex.Matches(List("TRIGGERS"), @"\['(\w+)'").Select(m => m.Groups[1].Value)))
            .Concat(Prefixed("setNav", Regex.Matches(List("SETTING_SECTIONS"), @"\d+").Select(m => m.Value)))
            .Concat(Prefixed("kinds", Enum.GetValues<BackupKind>().Select(BackupKinds.Id).Concat(new[] { "now", "snap", "round" })))
            .Concat(new[] { 1, 2 }.Select(SeasonOf));

    // A name in quotes anywhere on the page, such as the how-it-works cards' 'how1'.
    private static IEnumerable<string> QuotedOnPage() => Matches(@"'([\w.]+)'");

    private static string SeasonOf(int ruleVersion) =>
        new RunView("Save_A.bytes", "A", new Progress(1, 1, 0), "", "", "", "", "", "", false, false) { RuleVersion = ruleVersion }.Season;

    private static IEnumerable<string> Prefixed(string group, IEnumerable<string> keys) => keys.Select(key => group + "." + key);

    private static IEnumerable<string> Strings(string list) => Regex.Matches(List(list), @"'(\w+)'").Select(m => m.Groups[1].Value);

    private static string List(string name)
    {
        var match = Regex.Match(Page, @"var " + name + @" = \[(.*?)\];", RegexOptions.Singleline);

        Assert.True(match.Success, "page.js has no list " + name);

        return match.Groups[1].Value;
    }

    private static IEnumerable<string> Matches(string pattern) => Regex.Matches(Page, pattern).Select(m => m.Groups[1].Value);

    private static string ReadPage()
    {
        using var stream = typeof(PageTextsTests).Assembly.GetManifestResourceStream("SaveBackups.Tests.page.js")!;
        using var reader = new StreamReader(stream);

        return reader.ReadToEnd();
    }
}

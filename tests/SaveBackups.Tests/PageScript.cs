using ExiledToolkit.Web;
using Jint;
using SaveBackups.Core;

namespace SaveBackups.Tests;

/// <summary>
/// page.js as the plugin embeds it, behind the Toolkit's api.js, text.js and look.js, run in Jint on FakePage.js. What
/// the script posts is parsed with the real PageCommand, so a test sees the commands the plugin would act on.
/// </summary>
internal sealed class PageScript
{
    private readonly Engine _engine = new();

    public PageScript(bool isChinese = false)
    {
        foreach (var name in new[] { "SaveBackups.Tests.FakePage.js", "ExiledToolkit.api.js", "ExiledToolkit.text.js", "ExiledToolkit.look.js" }) _engine.Execute(Resource(name));

        _engine.Execute(PageTexts.Words.Script(isChinese));
        _engine.Execute(Resource("SaveBackups.Tests.page.js"));
        Hear();
    }

    /// <summary>Every command since the last <see cref="Take"/>.</summary>
    private readonly List<PageCommand> _sent = new();

    public List<PageCommand> Take()
    {
        var sent = _sent.ToList();

        _sent.Clear();

        return sent;
    }

    public void Run(string statements)
    {
        _engine.Execute(statements);
        Hear();
    }

    public string Text(string expression) => _engine.Evaluate($"String({expression})").AsString();

    public int Count(string action) => (int)_engine.Evaluate($"panelButtons({JsText.Literal(action)}).length").AsNumber();

    /// <summary>What the player can read in the window.</summary>
    public string Seen => Text("panel() ? shownText(panel()) : ''");

    public void Open(Screen screen) => Call("open", PageModel.Json(screen));

    public void Show(Screen screen) => Call("show", PageModel.Json(screen));

    public void Detail(RunDetail detail) => Call("detail", PageModel.Detail(detail));

    public void Call(string name, string json = "") => Run($"window.__slsavebackups.{name}({(json.Length == 0 ? "" : JsText.Literal(json))})");

    /// <summary>Clicks the first visible button for an action, or for an action and its argument.</summary>
    public void Click(string action, string? arg = null) => Run($"click(panelButton({JsText.Literal(action)}{(arg is null ? "" : ", " + JsText.Literal(arg))}))");

    public void Type(string box, string text) => Run($"type(field({JsText.Literal(box)}), {JsText.Literal(text)})");

    private void Hear()
    {
        var count = (int)_engine.Evaluate("posted.length").AsNumber();

        for (var i = 0; i < count; i++) _sent.Add(PageCommand.Parse(_engine.Evaluate($"posted[{i}]").AsString()));

        _engine.Execute("posted.length = 0");
    }

    private static string Resource(string name)
    {
        using var stream = typeof(PageScript).Assembly.GetManifestResourceStream(name) ?? throw new InvalidOperationException(name + " is not embedded in the test assembly");
        using var reader = new StreamReader(stream);

        return reader.ReadToEnd();
    }
}

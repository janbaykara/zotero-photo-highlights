import { assert } from "chai";
import { MenuManager } from "../src/utils/menuManager";

describe("menu manager", function () {
  let popup: XUL.MenuPopup;
  let doc: Document;

  beforeEach(function () {
    doc = Zotero.getMainWindow().document;
    popup = doc.createXULElement("menupopup") as XUL.MenuPopup;
    doc.documentElement!.append(popup);
  });

  afterEach(function () {
    popup.remove();
  });

  it("leaves boolean XUL attributes off when they are false", function () {
    new MenuManager().register(popup, {
      tag: "menuitem",
      id: "photo-highlights-test-off",
      label: "test",
      hidden: false,
      disabled: false,
      checked: false,
    });
    const item = popup.querySelector("#photo-highlights-test-off")!;
    assert.isFalse(item.hasAttribute("hidden"));
    assert.isFalse(item.hasAttribute("disabled"));
    assert.isFalse(item.hasAttribute("checked"));
    assert.isFalse(item.hasAttribute("oncommand"));
  });

  it("sets boolean XUL attributes when they are true", function () {
    new MenuManager().register(popup, {
      tag: "menuitem",
      id: "photo-highlights-test-on",
      label: "test",
      hidden: true,
      disabled: true,
      checked: true,
    });
    const item = popup.querySelector("#photo-highlights-test-on")!;
    assert.isTrue(item.hasAttribute("hidden"));
    assert.isTrue(item.hasAttribute("disabled"));
    assert.isTrue(item.hasAttribute("checked"));
  });

  it("sets --menuitem-icon and list-style-image for an icon", function () {
    new MenuManager().register(popup, {
      tag: "menuitem",
      id: "photo-highlights-test-icon",
      label: "test",
      icon: "chrome://photo-highlights/content/icons/favicon.png",
    });
    const item = popup.querySelector(
      "#photo-highlights-test-icon",
    ) as HTMLElement;
    assert.include(item.style.getPropertyValue("--menuitem-icon"), "favicon");
    assert.include(item.style.listStyleImage, "favicon");
  });

  it("removes a menu only from the document it is given", function () {
    const manager = new MenuManager();
    manager.register(popup, {
      tag: "menuitem",
      id: "photo-highlights-test-remove",
      label: "test",
    });
    const other = doc.implementation.createHTMLDocument("");
    manager.unregister("photo-highlights-test-remove", other);
    assert.isNotNull(popup.querySelector("#photo-highlights-test-remove"));
    manager.unregister("photo-highlights-test-remove", doc);
    assert.isNull(popup.querySelector("#photo-highlights-test-remove"));
  });
});

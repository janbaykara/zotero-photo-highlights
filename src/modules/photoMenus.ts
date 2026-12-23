import { getString } from "../utils/locale";
import { selectedBookId } from "../utils/itemPicker";
import { openPhotoToAnnotationDialog } from "./openPhotoToAnnotationDialog";

const PHOTO_MENU_IDS = ["photo-highlights-item", "photo-highlights-tools"];

export function registerPhotoMenus(win: _ZoteroTypes.MainWindow): void {
  const doc = win.document;
  unregisterPhotoMenus(win);
  ztoolkit.Menu.register(
    "item",
    {
      tag: "menuitem",
      id: "photo-highlights-item",
      label: getString("menu-photo-to-annotation"),
      commandListener: () => {
        const bookId = selectedBookId();
        openPhotoToAnnotationDialog(bookId, bookId != null);
      },
    },
    "after",
    undefined,
    doc,
  );
  ztoolkit.Menu.register(
    "menuTools",
    {
      tag: "menuitem",
      id: "photo-highlights-tools",
      label: getString("menu-photo-to-annotation"),
      commandListener: () => {
        openPhotoToAnnotationDialog(selectedBookId());
      },
    },
    "after",
    undefined,
    doc,
  );
}

export function unregisterPhotoMenus(win: _ZoteroTypes.MainWindow): void {
  for (const id of PHOTO_MENU_IDS) {
    ztoolkit.Menu.unregister(id, win.document);
  }
}

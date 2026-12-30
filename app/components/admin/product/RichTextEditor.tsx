
"use client";

import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";

import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo,
  Redo,
  Link as LinkIcon,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write product details...",
}: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,

    extensions: [
      StarterKit.configure({
        // These are registered separately below.
        link: false,
        underline: false,
      }),

      Underline,

      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: "text-blue-600 underline cursor-pointer",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),

      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],

    content: value || "",

    editorProps: {
      attributes: {
        class:
          "min-h-[220px] p-4 outline-none " +
          "[&_ul]:list-disc [&_ul]:pl-6 " +
          "[&_ol]:list-decimal [&_ol]:pl-6 " +
          "[&_li]:my-1 " +
          "[&_h1]:text-2xl [&_h1]:font-bold " +
          "[&_h2]:text-xl [&_h2]:font-bold " +
          "[&_p]:my-2",
        "data-placeholder": placeholder,
      },
    },

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Keep editor content synchronized with the form value.
  useEffect(() => {
    if (!editor) return;

    const currentContent = editor.getHTML();

    if (value !== currentContent) {
      editor.commands.setContent(value || "", {
        emitUpdate: false,
      });
    }
  }, [editor, value]);

  if (!editor) return null;

  const buttonClass = (active: boolean) =>
    `rounded-md p-2 transition hover:bg-gray-200 ${
      active
        ? "bg-gray-200 text-blue-600"
        : "text-gray-600"
    }`;

  function setLink() {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL", previousUrl || "");

    if (url === null) return;

    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }

    editor.chain().focus().setLink({ href: url.trim() }).run();
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-300 bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b bg-gray-50 p-2">
        <button
          type="button"
          title="Bold"
          className={buttonClass(editor.isActive("bold"))}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={17} />
        </button>

        <button
          type="button"
          title="Italic"
          className={buttonClass(editor.isActive("italic"))}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={17} />
        </button>

        <button
          type="button"
          title="Underline"
          className={buttonClass(editor.isActive("underline"))}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon size={17} />
        </button>

        <button
          type="button"
          title="Strikethrough"
          className={buttonClass(editor.isActive("strike"))}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough size={17} />
        </button>

        <span className="mx-1 h-6 border-l" />

        <button
          type="button"
          title="Heading 1"
          className={buttonClass(
            editor.isActive("heading", { level: 1 })
          )}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        >
          <Heading1 size={17} />
        </button>

        <button
          type="button"
          title="Heading 2"
          className={buttonClass(
            editor.isActive("heading", { level: 2 })
          )}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 size={17} />
        </button>

        <span className="mx-1 h-6 border-l" />

        {/* Bullet List */}
        <button
          type="button"
          title="Bullet List"
          className={buttonClass(editor.isActive("bulletList"))}
          onClick={() =>
            editor.chain().focus().toggleBulletList().run()
          }
        >
          <List size={17} />
        </button>

        {/* Numbered List */}
        <button
          type="button"
          title="Numbered List"
          className={buttonClass(editor.isActive("orderedList"))}
          onClick={() =>
            editor.chain().focus().toggleOrderedList().run()
          }
        >
          <ListOrdered size={17} />
        </button>

        <span className="mx-1 h-6 border-l" />

        <button
          type="button"
          title="Align Left"
          className={buttonClass(
            editor.isActive({ textAlign: "left" })
          )}
          onClick={() =>
            editor.chain().focus().setTextAlign("left").run()
          }
        >
          <AlignLeft size={17} />
        </button>

        <button
          type="button"
          title="Align Center"
          className={buttonClass(
            editor.isActive({ textAlign: "center" })
          )}
          onClick={() =>
            editor.chain().focus().setTextAlign("center").run()
          }
        >
          <AlignCenter size={17} />
        </button>

        <button
          type="button"
          title="Align Right"
          className={buttonClass(
            editor.isActive({ textAlign: "right" })
          )}
          onClick={() =>
            editor.chain().focus().setTextAlign("right").run()
          }
        >
          <AlignRight size={17} />
        </button>

        <button
          type="button"
          title="Insert Link"
          className={buttonClass(editor.isActive("link"))}
          onClick={setLink}
        >
          <LinkIcon size={17} />
        </button>

        <span className="mx-1 h-6 border-l" />

        <button
          type="button"
          title="Undo"
          disabled={!editor.can().undo()}
          className={buttonClass(false)}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo size={17} />
        </button>

        <button
          type="button"
          title="Redo"
          disabled={!editor.can().redo()}
          className={buttonClass(false)}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo size={17} />
        </button>
      </div>

      {/* Editor */}
      <EditorContent editor={editor} />
    </div>
  );
}

import { Editor, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import React from "react";
import "./tiptapStyles.css";
import { Button, Flex, Menu, Space, Tooltip } from "antd";
import { AlignCenterOutlined, AlignLeftOutlined, AlignRightOutlined, BlockOutlined, BoldOutlined, BorderHorizontalOutlined, CloseSquareOutlined, CodeOutlined, DeleteColumnOutlined, DeleteRowOutlined, HighlightOutlined, InsertRowAboveOutlined, InsertRowBelowOutlined, InsertRowLeftOutlined, InsertRowRightOutlined, ItalicOutlined, LayoutOutlined, MergeCellsOutlined, OrderedListOutlined, RedoOutlined, SplitCellsOutlined, StrikethroughOutlined, TableOutlined, UnderlineOutlined, UndoOutlined, UnorderedListOutlined } from "@ant-design/icons";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";
import { MdOutlineSubscript, MdOutlineSuperscript } from "react-icons/md";
interface TiptapEditorProps {
    value?: string;
    onChange?: (value: string) => void;
    readonly?: boolean;
    style?: React.CSSProperties;
    compact?: boolean;
}

export default function TiptapEditor(props: TiptapEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Highlight,
            Table.configure({ resizable: true }),
            TableRow,
            TableCell,
            TableHeader,
            Superscript,
            Subscript

        ],
        editable: !props.readonly,
        content: props.value || "",
        onUpdate: ({ editor }) => {
            if (editor && props.onChange) {
                props.onChange(editor.getHTML());
            }
        }
    });
    return <>

        <Flex style={props.style} vertical>

            {!props.readonly && editor && <div className="menu-bar">
                <MenuBar editor={editor} />
            </div>
            }

            <EditorContent className={`tiptap-editor-content ${props.compact ? "compact" : ''} ` + (props.readonly ? "no-border" : "")}
                editor={editor} />
            {!props.readonly && <Space style={{ userSelect: "none" }}>
                <i>Note: 'enter' for new paragraph, 'shift+enter' for new line</i>
            </Space>}
        </Flex>
    </>
}



function MenuBar({
    editor }: { editor: Editor }) {
    return <>
        <Flex gap={10} wrap="wrap">

            <Space.Compact>
                <Tooltip title="Undo">
                    <Button
                        type="text"
                        icon={<UndoOutlined />}
                        disabled={!editor.can().undo()}
                        onClick={() => editor.chain().focus().undo().run()} />
                </Tooltip>
                <Tooltip title="Redo">
                    <Button
                        type="text"
                        icon={<RedoOutlined />}
                        disabled={!editor.can().redo()}
                        onClick={() => editor.chain().focus().redo().run()} />
                </Tooltip>

            </Space.Compact>
            <Space.Compact>
                <Tooltip title="Bold">
                    <Button
                        type={editor.isActive("bold") ? "primary" : "text"}
                        icon={<BoldOutlined />}
                        disabled={!editor.can().chain().focus().toggleBold().run()}
                        onClick={() => editor.chain().focus().toggleBold().run()} />
                </Tooltip>
                <Tooltip title="Italic">
                    <Button
                        type={editor.isActive("italic") ? "primary" : "text"}
                        icon={<ItalicOutlined />}
                        disabled={!editor.can().chain().focus().toggleItalic().run()}
                        onClick={() => editor.chain().focus().toggleItalic().run()} />
                </Tooltip>
                <Tooltip title="Underline">
                    <Button
                        type={editor.isActive("underline") ? "primary" : "text"}
                        icon={<UnderlineOutlined />}
                        disabled={!editor.can().chain().focus().toggleUnderline().run()}
                        onClick={() => editor.chain().focus().toggleUnderline().run()} />
                </Tooltip>
                <Tooltip title="Strike">
                    <Button
                        type={editor.isActive("strike") ? "primary" : "text"}
                        icon={<StrikethroughOutlined />}
                        disabled={!editor.can().chain().focus().toggleStrike().run()}
                        onClick={() => editor.chain().focus().toggleStrike().run()} />
                </Tooltip>
                <Tooltip title="Highlight">
                    <Button
                        type={editor.isActive("highlight") ? "primary" : "text"}
                        icon={<HighlightOutlined />}
                        disabled={!editor.can().chain().focus().toggleHighlight({ color: "yellow" }).run()}
                        onClick={() => editor.chain().focus().toggleHighlight({ color: "yellow" }).run()} />
                </Tooltip>
                <Tooltip title="Superscript">
                    <Button
                        type={editor.isActive("superscript") ? "primary" : "text"}
                        icon={<MdOutlineSuperscript />}
                        disabled={!editor.can().chain().focus().toggleSuperscript().run()}
                        onClick={() => editor.chain().focus().toggleSuperscript().run()} />
                </Tooltip>
                <Tooltip title="Subscript">
                    <Button
                        type={editor.isActive("subscript") ? "primary" : "text"}
                        icon={<MdOutlineSubscript />}
                        disabled={!editor.can().chain().focus().toggleSubscript().run()}
                        onClick={() => editor.chain().focus().toggleSubscript().run()} />
                </Tooltip>

            </Space.Compact>
            <Space.Compact>
                <Tooltip title="Left Align">
                    <Button
                        type={editor.isActive({ textAlign: 'left' }) ? "primary" : "text"}
                        icon={<AlignLeftOutlined />}
                        disabled={!editor.can().chain().focus().setTextAlign("left").run()}
                        onClick={() => editor.chain().focus().setTextAlign("left").run()} />
                </Tooltip>
                <Tooltip title="Center Align">
                    <Button
                        type={editor.isActive({ textAlign: 'center' }) ? "primary" : "text"}
                        icon={<AlignCenterOutlined />}
                        disabled={!editor.can().chain().focus().setTextAlign("center").run()}
                        onClick={() => editor.chain().focus().setTextAlign("center").run()} />
                </Tooltip>
                <Tooltip title="Right Align">
                    <Button
                        type={editor.isActive({ textAlign: 'right' }) ? "primary" : "text"}
                        icon={<AlignRightOutlined />}
                        disabled={!editor.can().chain().focus().setTextAlign("right").run()}
                        onClick={() => editor.chain().focus().setTextAlign("right").run()} />
                </Tooltip>
            </Space.Compact>
            <Space.Compact>
                <Tooltip title="Code">
                    <Button
                        type={editor.isActive("code") ? "primary" : "text"}
                        icon={<CodeOutlined />}
                        disabled={!editor.can().chain().focus().toggleCodeBlock().run()}

                        onClick={() => editor.chain().focus().toggleCodeBlock().run()} />
                </Tooltip>
                <Tooltip title="Bullet List">
                    <Button
                        type={editor.isActive("bulletList") ? "primary" : "text"}
                        icon={<UnorderedListOutlined />}
                        disabled={!editor.can().chain().focus().toggleBulletList().run()}
                        onClick={() => editor.chain().focus().toggleBulletList().run()} />
                </Tooltip>
                <Tooltip title="Number List">
                    <Button
                        type={editor.isActive("orderedList") ? "primary" : "text"}
                        icon={<OrderedListOutlined />}
                        disabled={!editor.can().chain().focus().toggleOrderedList().run()}
                        onClick={() => editor.chain().focus().toggleOrderedList().run()} />
                </Tooltip>


            </Space.Compact>

            <Space.Compact>

                <Tooltip title="Insert Table">
                    <Button
                        type="text"
                        icon={<TableOutlined />}
                        disabled={!editor.can().chain().focus().insertTable().run()}
                        onClick={() => editor.chain().focus().insertTable().run()} />
                </Tooltip>

                <Tooltip title="Insert Row Above">
                    <Button
                        type="text"
                        icon={<InsertRowAboveOutlined />}
                        disabled={!editor.can().chain().focus().addRowBefore().run()}
                        onClick={() => editor.chain().focus().addRowBefore().run()} />
                </Tooltip>
                <Tooltip title="Insert Row Below">
                    <Button
                        type="text"
                        icon={<InsertRowBelowOutlined />}
                        disabled={!editor.can().chain().focus().addRowAfter().run()}
                        onClick={() => editor.chain().focus().addRowAfter().run()} />
                </Tooltip>

                <Tooltip title="Insert Column Before">
                    <Button
                        type="text"
                        icon={<InsertRowLeftOutlined />}
                        disabled={!editor.can().chain().focus().addColumnBefore().run()}
                        onClick={() => editor.chain().focus().addColumnBefore().run()} />
                </Tooltip>
                <Tooltip title="Insert Column After">
                    <Button
                        type="text"
                        icon={<InsertRowRightOutlined />}
                        disabled={!editor.can().chain().focus().addColumnAfter().run()}
                        onClick={() => editor.chain().focus().addColumnAfter().run()} />
                </Tooltip>

                <Tooltip title="Delete Row">
                    <Button
                        type="text"
                        icon={<DeleteRowOutlined />}
                        disabled={!editor.can().chain().focus().deleteRow().run()}
                        onClick={() => editor.chain().focus().deleteRow().run()} />
                </Tooltip>
                <Tooltip title="Delete Column">
                    <Button
                        type="text"
                        icon={<DeleteColumnOutlined />}
                        disabled={!editor.can().chain().focus().deleteColumn().run()}
                        onClick={() => editor.chain().focus().deleteColumn().run()} />
                </Tooltip>
                <Tooltip title="Delete Table">
                    <Button
                        type="text"
                        icon={<CloseSquareOutlined />}
                        disabled={!editor.can().chain().focus().deleteTable().run()}
                        onClick={() => editor.chain().focus().deleteTable().run()} />
                </Tooltip>
                <Tooltip title="Merge Cells">
                    <Button
                        type="text"
                        icon={<MergeCellsOutlined />}
                        disabled={!editor.can().chain().focus().mergeCells().run()}
                        onClick={() => editor.chain().focus().mergeCells().run()} />
                </Tooltip>
                <Tooltip title="Split Cell">
                    <Button
                        type="text"
                        icon={<SplitCellsOutlined />}
                        disabled={!editor.can().chain().focus().splitCell().run()}
                        onClick={() => editor.chain().focus().splitCell().run()} />
                </Tooltip>
                <Tooltip title="Toggle Header">
                    <Button
                        type="text"
                        icon={< LayoutOutlined />}
                        disabled={!editor.can().chain().focus().toggleHeaderRow().run()}
                        onClick={() => editor.chain().focus().toggleHeaderRow().run()}></Button>
                </Tooltip>

            </Space.Compact>
        </Flex >
    </>
}
import React from "react";
import { IResourceComponentsProps, useShow, useOne, useCreate, useGetIdentity, useMany, useModal, useInvalidate, BaseRecord } from "@refinedev/core";
import {
    Show,
    NumberField,
    DateField,
    TextField,
    UrlField,
    BooleanField,
    TagField,
    useForm,
    useSimpleList,
    useModalForm,
    DeleteButton,
    EditButton,
    useDrawerForm,
    Edit,
} from "@refinedev/antd";
import { Typography, Tag, Row, Col, Flex, Form, Divider, Button, List, Space, Upload, Modal, Drawer, FormProps, ButtonProps } from "antd";
import { table } from "console";
import TiptapEditor from "../../components/tiptap/tiptapEditor";
import { UserData } from "../../utility/userData";
import { useNavigate } from "react-router-dom";
import { TextProps } from "antd/es/typography/Text";
import { CustomerNameField, InvoiceNoField, InvoiceUrlField, UserNameField } from "../../components/fields";
import { PORTFOLIO_URL_PREFIX, UPLOADS_BUCKET, uploadFilePath } from "../../utility/constants";
import { IFile, normalizeFile } from "../../utility/normalizeFile";
import { RcFile } from "antd/es/upload";
import { supabaseClient } from "../../utility/supabaseClient";
import { v4 as uuidv4 } from 'uuid';
import { MdAddComment, MdOutlineAttachment } from "react-icons/md";
import { DeleteOutlined, EditOutlined, PaperClipOutlined, PlusOutlined, UserOutlined } from "@ant-design/icons";
import { RETURN_SHIPMENT_SELECT_OPTS } from "../../components/shipmentReturnSelect";
import { CustomerNotesList } from "../customers";

const { Title } = Typography;

const TagsDisplay: React.FC<{ tags?: string[] }> = ({ tags }) => {
    return (
        <>
            <Title level={5}>Tags</Title>
            {tags?.filter(x => !!x).map((tag, index) => (
                <Tag key={index}>{tag}</Tag>
            ))}
        </>
    );
};
const AssigneesDisplay: React.FC<{ assignees?: string[] }> = ({ assignees }) => {
    return (
        <>
            <Title level={5}>Assignees</Title>
            {assignees?.filter(x => !!x).map((value, index) => (
                <Tag icon={<UserOutlined />} key={index}>{value}</Tag>
            ))}
        </>
    );
};


const ReturnShipmentDisplay: React.FC<{ value: string }> = (props) => {
    return <>
        <Title level={5}>Return Shipment</Title>
        {props.value && <Tag>{RETURN_SHIPMENT_SELECT_OPTS.find(x => x.value == props.value)?.label || props.value}</Tag>}
        {!props.value && <>N/A</>}
    </>
}

export const OrdersShow: React.FC<IResourceComponentsProps> = () => {
    const { queryResult } = useShow();
    const { data, isLoading } = queryResult;

    const record = data?.data;


    const { data: customerData, isLoading: customerIsLoading } = useOne({
        resource: "customers",
        id: record?.customer_id || "",
        queryOptions: {
            enabled: !!record,
        },
    });


    const { data: currentUser } = useGetIdentity<UserData>();

    const { modalProps: addCommentModalProps,
        formProps: addCommentFormProps,
        onFinish, form,
        show: createModalShow,
        close: createModalClose
    } = useModalForm({
        resource: "shotdirections",
        action: "create",
    });

    const customer = customerData?.data;
    const nda = customer?.nda ?? false;

    const userRole = currentUser?.app_metadata.userrole || 'customer';
    const canEdit = userRole === 'admin';
    const canShowInvoice = userRole === 'admin';
    return (
        <Show title="Order Details" canEdit={canEdit} isLoading={isLoading}>
            <Row gutter={24}>
                <Col span={12}>
                    <Title level={5}>Order #</Title>
                    <TextField value={record?.invoice_no ?? "N/A"} />
                    <Title level={5}>Status</Title>
                    <TextField value={record?.status} />
                    <Title level={5}>Customer</Title>
                    <CustomerNameField id={record?.customer_id || ""} />
                    <Title level={5}>Project</Title>
                    <TextField value={record?.project} />
                    <AssigneesDisplay assignees={record?.assignees} />
                    <Title level={5}>NDA</Title>
                    {nda ? '✅' : '❌'}
                    <Title level={5}>MM Contract</Title>
                    {customer?.mm_contract ? '✅' : '❌'}
                    <Title level={5}>Large Customer</Title>
                    {customer?.large_customer ? '✅' : '❌'}
                    <Title level={5}>Created At</Title>
                    {record?.created_at && <DateField format="ll" value={record?.created_at} /> || "N/A"}
                    <Title level={5}>Placed</Title>
                    {record?.placed && <DateField format="ll" value={record?.placed} /> || "N/A"}
                    <Title level={5}>Checked In</Title>
                    {record?.checked_in && <DateField format="ll" value={record?.checked_in} /> || "N/A"}
                    <Title level={5}>Due</Title>
                    {record?.due && <DateField format="ll" value={record?.due} /> || "N/A"}
                </Col>

                <Col span={12}>
                    <Title level={5}>Invoice URL</Title>
                    <InvoiceUrlField id={record?.invoice_id} />
                    <Title level={5}>Surface Type</Title>
                    <TextField value={record?.surface_type || 'N/A'} />
                    <Title level={5}>File Type</Title>
                    <TextField value={record?.file_type || 'N/A'} />
                    <Title level={5}>Revision Start</Title>
                    {record?.revision_start && <DateField format="ll" value={record?.revision_start} /> || "N/A"}
                    <Title level={5}>Revision Due</Title>
                    {record?.revision_due && <DateField format="ll" value={record?.revision_due} /> || "N/A"}
                    <Title level={5}>Shots Fulfilled</Title>
                    <TextField value={`${record?.n_images_fulfilled || 0} out of ${record?.n_images || 0}`} />
                    <Title level={5}>Fulfilled At</Title>
                    {record?.fulfilled_at && <DateField format="ll" value={record?.fulfilled_at} /> || "N/A"}
                    <Title level={5}>Portfolio Url</Title>
                    <UrlField target="_blank" value={PORTFOLIO_URL_PREFIX + record?.portfolio_url} />
                    <TagsDisplay tags={record?.tags} />
                    <ReturnShipmentDisplay value={record?.return_shipment} />
                    <Title level={5}>Return Notice Sent At</Title>
                    {record?.notice_at && <DateField format="ll" value={record?.notice_at} /> || "N/A"}
                </Col>
            </Row>
            <Divider />
            <h2>Customer Notes</h2>
            <CustomerNotesList customer={customer} />
            <Divider />
            <h2>Order Notes</h2>
            {/* Short directions like comment list with comment box on the top */}
            <Flex vertical>
                <Button style={{
                    alignSelf: "flex-end",
                }} icon={<PlusOutlined />} type="primary" onClick={() => createModalShow()}>Add Note</Button>
                <ShotDirectionsList order={record} />
                <Modal
                    destroyOnClose
                    {...addCommentModalProps}
                    title="Add Note"
                >

                    <Form {...addCommentFormProps} onFinish={async (values) => {
                        const newValues = {
                            ...values,
                            order_id: record?.id,
                            user_id: currentUser?.id
                        }
                        if (addCommentFormProps.onFinish) {
                            addCommentFormProps.onFinish(newValues);
                        }

                    }}>
                        <Form.Item name="content" label=""
                            rules={[
                                {
                                    required: true,
                                    message: "Note content is required"
                                }
                            ]
                            }
                        >
                            <TiptapEditor />
                        </Form.Item>
                        <Form.Item label="Attachments">
                            <Form.Item
                                name="files"
                                valuePropName="files"
                                normalize={normalizeFile}
                                noStyle
                            >
                                <Upload.Dragger
                                    name="file"
                                    listType="text"
                                    multiple
                                    customRequest={async ({
                                        file,
                                        onError,
                                        onSuccess,
                                    }) => {

                                        try {
                                            const fileUUID = uuidv4();

                                            const filePath = uploadFilePath(record?.id?.toString() || '_default', fileUUID);
                                            let resp = await supabaseClient.storage
                                                .from(UPLOADS_BUCKET)
                                                .upload(filePath, file, {
                                                    cacheControl: "3600",
                                                    upsert: true,

                                                });
                                            if (resp.error) {
                                                throw resp.error;
                                            }

                                            const xhr = new XMLHttpRequest();
                                            onSuccess &&
                                                onSuccess(
                                                    { path: filePath, },
                                                    xhr,
                                                );
                                        } catch (error) {
                                            onError &&
                                                onError(new Error("Upload Error"));
                                        }
                                    }}
                                >
                                    <p className="ant-upload-text">
                                        Drag & drop files
                                    </p>
                                </Upload.Dragger>
                            </Form.Item>
                        </Form.Item>
                    </Form>
                </Modal>

            </Flex>
        </Show >
    );
};



function ShotDirectionsList(props: { order: any }) {
    const { listProps: shotDirectionsListProps } = useSimpleList({
        resource: "shotdirections",
        syncWithLocation: false,
        sorters: {
            permanent: [

                {
                    field: "created_at",
                    order: "desc"
                }
            ]
        },
        filters: {
            permanent: [
                {
                    field: "order_id",
                    operator: "eq",
                    value: props.order?.id
                }
            ]
        }
    })
    const renderShotDirections = (item: any) => {
        const downloadFile = async (file: IFile) => {
            const { data, error } = await supabaseClient.storage
                .from(UPLOADS_BUCKET)
                .download(file.path);

            if (error) {
                throw error;
            }

            const url = URL.createObjectURL(data);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", file.name);
            document.body.appendChild(link);
            link.click();
            link.remove();
        }
        return (
            <List.Item actions={[
                <DeleteButton resource="shotdirections" recordItemId={item.id} hideText />,
                <EditShotDirectionButton id={item.id} />
            ]} key={item.id}>
                <Flex vertical>
                    <UserNameField strong underline id={item.user_id} />
                    <TiptapEditor style={{
                        marginTop: "0.75rem",
                        marginBottom: "0.75rem"
                    }} value={item.content} readonly={true} />
                    <DateField type="secondary" italic format="lll" value={item.created_at} />
                    {Array.isArray(item.files) && item.files.length > 0 && <Typography.Title level={5}>Attachments</Typography.Title>}
                    <Space>
                        {item.files?.map((file: IFile) => {
                            return <Button type="link" icon={<PaperClipOutlined />} onClick={() => downloadFile(file)}>{file.name}</Button>
                        })}
                    </Space>
                </Flex>
            </List.Item>
        );
    }
    return <List {...shotDirectionsListProps} rowKey={(item: BaseRecord) => {
        return item.id + item.content
    }} renderItem={renderShotDirections} />
}

function EditShotDirectionButton(props: { id: string }) {
    const invalidate = useInvalidate();
    const { formProps, drawerProps, show, close, saveButtonProps, queryResult, onFinish } = useDrawerForm({
        action: "edit",
        resource: "shotdirections",
        redirect: false,
        id: props.id,
    });
    return <>
        <Button icon={<EditOutlined />} onClick={() => {
            show(props.id)
        }}></Button>
        <Drawer {...drawerProps} title="Edit" >
            <ShotDirectionEditForm
                formProps={formProps}
                saveButtonProps={saveButtonProps}
                queryResult={queryResult}
                onFinish={onFinish}
            />
        </Drawer>
    </>
}


function ShotDirectionEditForm(props: {
    formProps: FormProps,
    saveButtonProps: ButtonProps,
    queryResult: any,
    onFinish: (values: any) => void

}) {
    return <Form {...props.formProps} onFinish={(values) => {
        const existingFiles = props.queryResult?.data?.data?.files || [];
        const newValues = {
            ...values,
            files: [...existingFiles, ...values.files]
        }
        props.onFinish(newValues)
    }} >
        <Form.Item name="content" label=""
            rules={[
                {
                    required: true,
                    message: "Note content is required"
                }
            ]
            }
        >
            <TiptapEditor />
        </Form.Item>
        <Form.Item label="Attachments">
            <Form.Item
                name="files"
                valuePropName="files"
                normalize={normalizeFile}
                noStyle
            >
                <Upload.Dragger
                    name="file"
                    listType="text"
                    multiple
                    customRequest={async ({
                        file,
                        onError,
                        onSuccess,
                    }) => {

                        try {
                            const fileUUID = uuidv4();

                            const filePath = uploadFilePath(props.queryResult.data?.data?.order_id?.toString() || '_default', fileUUID);
                            let resp = await supabaseClient.storage
                                .from(UPLOADS_BUCKET)
                                .upload(filePath, file, {
                                    cacheControl: "3600",
                                    upsert: true,

                                });
                            if (resp.error) {
                                throw resp.error;
                            }

                            const xhr = new XMLHttpRequest();
                            onSuccess &&
                                onSuccess(
                                    { path: filePath, },
                                    xhr,
                                );
                        } catch (error) {
                            onError &&
                                onError(new Error("Upload Error"));
                        }
                    }}
                >

                    <p className="ant-upload-text">
                        Drag & drop files
                    </p>
                </Upload.Dragger>
            </Form.Item>
        </Form.Item>
        <Space direction="vertical">
            {props.queryResult?.data?.data?.files?.map((file: IFile) => {
                return <Button type="link" icon={<PaperClipOutlined />} onClick={() => downloadFile(file)}>{file.name}</Button>
            })}
        </Space>
        <Form.Item >
            <Button type="primary" htmlType="submit" {...props.saveButtonProps} >Save</Button>
        </Form.Item>
    </Form>


}


const downloadFile = async (file: IFile) => {
    const { data, error } = await supabaseClient.storage
        .from(UPLOADS_BUCKET)
        .download(file.path);

    if (error) {
        throw error;
    }

    const url = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", file.name);
    document.body.appendChild(link);
    link.click();
    link.remove();
}
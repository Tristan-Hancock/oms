import React from "react";
import { IResourceComponentsProps, useShow, BaseRecord, useMany, useGetIdentity, useInvalidate } from "@refinedev/core";
import {
    Show,
    useTable,
    NumberField,
    DateField,
    EditButton,
    ShowButton,
    TagField,
    EmailField,
    TextField,
    UrlField,
    BooleanField,
    useSimpleList,
    DeleteButton,
    useModalForm,
    getDefaultSortOrder,
    useDrawerForm,
} from "@refinedev/antd";
import { Col, Flex, Row, Typography, Table, Space, Card, Modal, Form, List, Button, Upload, Drawer, } from "antd";
import StatusText from "../../components/statusText";
import { CustomerNameField, CustomerSpendingField, UserNameField } from "../../components/fields";
import { PORTFOLIO_URL_PREFIX, UPLOADS_BUCKET, uploadFilePath } from "../../utility/constants";
import { EditOutlined, PaperClipOutlined, PlusOutlined, UserOutlined } from "@ant-design/icons";
import { IFile, normalizeFile } from "../../utility/normalizeFile";
import { supabaseClient } from "../../utility";
import { v4 as uuidv4 } from 'uuid';
import TiptapEditor from "../../components/tiptap/tiptapEditor";
import { UserData } from "../../utility/userData";

const { Title } = Typography;
const { Text } = Typography

export const CustomersShow: React.FC<IResourceComponentsProps> = () => {
    const { queryResult } = useShow();
    const { data, isLoading } = queryResult;

    const record = data?.data;

    const { tableProps, sorters } = useTable({
        resource: "orders",
        sorters: {
            permanent: [
                {
                    field: "id",
                    order: "asc",
                }
            ]
        },
        syncWithLocation: true,
        filters: {
            permanent: [{ field: 'customer_id', value: record?.id, operator: 'eq' }],
        },
    });

    const { data: customerData, isLoading: customerIsLoading } = useMany({
        resource: "customers",
        ids: tableProps?.dataSource?.map((item) => item?.customer_id).filter(x => !!x) ?? [],
        queryOptions: {
            enabled: !!tableProps?.dataSource,
        },
    });

    const { data: userData, isLoading: userIsLoading } = useMany({
        resource: "users",
        ids: tableProps?.dataSource?.map((item) => item?.user_id).filter(x => !!x) ?? [],
        queryOptions: {
            enabled: !!tableProps?.dataSource,
        },
    });
    const { data: currentUser } = useGetIdentity<UserData>();


    const { modalProps: addCommentModalProps,
        formProps: addCommentFormProps,
        onFinish, form,
        show: createModalShow,
        close: createModalClose
    } = useModalForm({
        resource: "customer_notes",
        action: "create",
    });


    return (

        <Show title="Customer Details" isLoading={isLoading}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <Card>
                    <Flex vertical gap={12} style={{ maxWidth: 500 }}>
                        <div>
                            <Title level={5}>ID</Title>
                            <NumberField value={record?.id ?? ""} />
                        </div>
                        <Row gutter={24}>
                            <Col span={12}>
                                <Title level={5}>Created At</Title>
                                <DateField format="ll" value={record?.created_at} />
                            </Col>
                            <Col span={12}>
                                <Title level={5}>Total Spending</Title>
                                {record?.id && <CustomerSpendingField id={record?.id as string} />}
                            </Col>
                        </Row>
                        <Row gutter={24} >
                            <Col span={12}>
                                <Title level={5}>First Name</Title>
                                <TextField value={record?.first_name} />
                            </Col>
                            <Col span={12}>
                                <Title level={5}>Last Name</Title>
                                <TextField value={record?.last_name || 'N/A'} />
                            </Col>
                        </Row>
                        <div>
                            <Title level={5}>Email</Title>
                            <EmailField value={record?.email} />
                        </div>
                        <div>
                            <Title level={5}>Organization</Title>
                            <TextField value={record?.org || 'N/A'} />
                        </div>
                        <Row gutter={12}>
                            <Col span={8}>
                                <Title level={5}>Large Customer</Title>
                                <BooleanField value={record?.large_customer} />
                            </Col>
                            <Col span={8}>
                                <Title level={5}>Mm Contract</Title>
                                <BooleanField value={record?.mm_contract} />
                            </Col>
                            <Col span={8}>
                                <Title level={5}>Nda</Title>
                                <BooleanField value={record?.nda} />
                            </Col>
                        </Row>
                        <div>
                            <Title level={5}>Since</Title>
                            {record?.since && <DateField format="ll" value={record?.since} /> || 'N/A'}
                        </div>
                    </Flex>
                </Card>
                <Card>
                    <Title level={4}>Orders</Title>
                    <Table {...tableProps} rowKey="id">
                        <Table.Column
                            sorter
                            defaultSortOrder={getDefaultSortOrder("invoice_no", sorters)}
                            dataIndex="invoice_no" title="Order #" render={(value, record: any) => {
                                return <ShowButton type="link" icon={false} resource="orders" recordItemId={record.id} >{value}</ShowButton>
                            }} />
                        <Table.Column
                            sorter
                            defaultSortOrder={getDefaultSortOrder("project", sorters)}
                            dataIndex="project" title="Project" />
                        <Table.Column
                            dataIndex={["customer_id"]}
                            title="Customer"
                            render={(value) => {
                                if (customerIsLoading) {
                                    return <>Loading...</>
                                } else {
                                    return <CustomerNameField data={customerData?.data} id={value} />
                                }
                            }
                            }
                        />
                        <Table.Column
                            sorter
                            defaultSortOrder={getDefaultSortOrder("placed", sorters)}
                            dataIndex={["placed"]}
                            title="Placed"
                            render={(value: any) => <DateField format="ll" value={value} />}
                        />
                        <Table.Column
                            sorter
                            defaultSortOrder={getDefaultSortOrder("checked_in", sorters)}
                            dataIndex={["checked_in"]}
                            title="Checked In"
                            render={(value: any) => value ? <DateField format="ll" value={value} /> : <Text type="secondary">Not set</Text>}
                        />
                        <Table.Column
                            sorter
                            defaultSortOrder={getDefaultSortOrder("status", sorters)}
                            dataIndex="status" title="Status" render={(value: any) => <StatusText status={value} />} />
                        <Table.Column
                            sorter
                            defaultSortOrder={getDefaultSortOrder("due", sorters)}
                            dataIndex={["due"]}
                            title="Due"
                            render={(value: any) => value ? <DateField format="ll" value={value} /> : <Text type="secondary">Not set</Text>}
                        />
                        <Table.Column
                            sorter
                            defaultSortOrder={getDefaultSortOrder("n_images_fulfilled", sorters)}
                            dataIndex={['n_images_fulfilled']}
                            title="Shots Fulfilled"
                            render={(values, record: any) => {
                                return `${record.n_images_fulfilled || 0} out of ${record.n_images || 0}`
                            }}
                        />
                        <Table.Column
                            sorter
                            defaultSortOrder={getDefaultSortOrder("portfolio_url", sorters)}
                            dataIndex={["portfolio_url"]}
                            title="Portfolio Url"
                            render={(value: any) => <UrlField target="_blank" value={PORTFOLIO_URL_PREFIX + value} />}
                        />

                        <Table.Column
                            dataIndex={["assignees"]}
                            title="Assignees"
                            render={(values) => {
                                return values?.filter((x: any) => !!x).map((value: any) => <TagField icon={<UserOutlined />} value={value} />)
                            }
                            }
                        />
                        <Table.Column
                            dataIndex={["tags"]}
                            title="Tags"
                            render={(values: any) => {
                                return values?.filter((x: any) => !!x).map((value: any) => <TagField color="green" value={value} />)
                            }
                            }
                        />
                        <Table.Column
                            title="Actions"
                            dataIndex="actions"
                            render={(_, record: BaseRecord) => (
                                <Space>
                                    <EditButton
                                        hideText
                                        recordItemId={record.id}
                                    />
                                    <ShowButton
                                        hideText
                                        resource="orders"
                                        recordItemId={record.id}
                                    />
                                </Space>
                            )}
                        />
                    </Table>
                </Card>
                <Card >
                    <Flex vertical>
                        <Title level={4}>Notes</Title>
                        <Button style={{
                            alignSelf: "flex-end",
                        }} icon={<PlusOutlined />} type="primary" onClick={() => createModalShow()}>Add Note</Button>
                        <CustomerNotesList customer={record} />
                        <Modal
                            destroyOnClose
                            {...addCommentModalProps}
                            title="Add Note"
                        >
                            <Form {...addCommentFormProps} onFinish={async (values) => {
                                const newValues = {
                                    ...values,
                                    customer_id: record?.id,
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
                                            message: "Note content is required",
                                        }
                                    ]}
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
                </Card>
            </div>
        </Show>
    );
};

export function CustomerNotesList(props: { customer: any }) {
    const { listProps: notesListProps } = useSimpleList({
        resource: "customer_notes",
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
                    field: "customer_id",
                    operator: "eq",
                    value: props.customer?.id
                }
            ]
        }
    })
    const renderNotes = (item: any) => {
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
                <DeleteButton resource="customer_notes" recordItemId={item.id} hideText />,
                <EditCustomerNoteButton id={item.id} />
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
    return <List   {...notesListProps} rowKey={(item) => {
        return item.id + item.content
    }} renderItem={renderNotes} />
}



function EditCustomerNoteButton(props: { id: string }) {
    const { formProps, drawerProps, show, close, saveButtonProps, queryResult, onFinish } = useDrawerForm({
        action: "edit",
        resource: "customer_notes",
        redirect: false,
        id: props.id,
    });
    return <>
        <Button icon={<EditOutlined />} onClick={() => {
            show(props.id)
        }}></Button>
        <Drawer {...drawerProps} title="Edit" >
            <CustomerNotesEditForm
                formProps={formProps}
                saveButtonProps={saveButtonProps}
                queryResult={queryResult}
                onFinish={onFinish}
            />
        </Drawer>
    </>
}


function CustomerNotesEditForm(props: {
    formProps: any;
    saveButtonProps: any;
    queryResult: any;
    onFinish: any;
}) {
    const { formProps, saveButtonProps, queryResult, onFinish } = props;
    const { data, isLoading } = queryResult;
    return (
        <Form {...formProps} onFinish={(values) => {
            const existingFiles = data.data?.files || [];
            const newValues = {
                ...values,
                files: [...existingFiles, ...values.files]
            }
            onFinish(newValues)
        }} >
            <Form.Item name="content" label=""
                rules={[
                    {
                        required: true,
                        message: "Note content is required",
                    }
                ]}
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

                                const filePath = uploadFilePath(data.data?.customer_id?.toString() || '_default', fileUUID);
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
            <Space direction="vertical" >
                {data?.data?.files?.map((file: IFile) => {
                    return <Button type="link" icon={<PaperClipOutlined />} onClick={() => downloadFile(file)}>{file.name}</Button>
                })}
            </Space>
            <Form.Item>
                <Button {...saveButtonProps} type="primary" loading={isLoading}>
                    Save
                </Button>
            </Form.Item>
        </Form>
    );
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
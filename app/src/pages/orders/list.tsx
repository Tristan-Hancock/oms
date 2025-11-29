import React from "react";
import { IResourceComponentsProps, BaseRecord, useMany, useGetIdentity } from "@refinedev/core";
import {
    useTable,
    List,
    EditButton,
    ShowButton,
    DateField,
    UrlField,
    TagField,
    BooleanField,
    CreateButton,
    getDefaultSortOrder,
    useDrawerForm,
} from "@refinedev/antd";
import { Table, Space, Typography, Drawer, Spin, Button, Flex } from "antd";
import StatusText from "../../components/statusText";
import { Tag } from "antd";
import { CustomerNameField, InvoiceNoField, UserNameField } from "../../components/fields";
import { PORTFOLIO_URL_PREFIX } from "../../utility/constants";
import { UserData } from "../../utility/userData";
import { ImportButton } from "./importButton";
import { EditOutlined, UserOutlined } from "@ant-design/icons";
import { EditOrderButton } from "./editOrderButton";
import { NotesCount } from "../tracking/filteredOrders";
const { Text } = Typography
export const OrdersList: React.FC<IResourceComponentsProps> = () => {
    const user = useGetIdentity().data as UserData;
    const userRole = user.app_metadata.userrole || 'customer';
    const showEditButton = userRole === 'admin' || userRole === 'photographer';
    // const canShowInvoice = userRole === 'admin';
    const { tableProps, sorter } = useTable({
        resource: "searchable_orders",
        sorters: {
            initial: [
                {
                    field: "placed",
                    order: "desc"
                }
            ]
        },
        syncWithLocation: true,
    });

    const { data: customerData, isLoading: customerIsLoading } = useMany({
        resource: "customers",
        ids: tableProps?.dataSource?.map((item) => item?.customer_id).filter((x) => !!x) ?? [],
        queryOptions: {
            enabled: !!tableProps?.dataSource,
        },
    });

    const { data: notesCount, isLoading: notesCountLoading } = useMany({
        resource: "shotdirections_count",
        ids: tableProps?.dataSource?.map((item) => item?.id!).filter(x => !!x) ?? [],
        queryOptions: {
            enabled: !!tableProps?.dataSource,
        },
    });


    // const { data: userData, isLoading: userIsLoading } = useMany({
    //     resource: "users",
    //     ids: tableProps?.dataSource?.map((item) => item?.user_id).filter((x) => !!x) ?? [],
    //     queryOptions: {
    //         enabled: !!tableProps?.dataSource,
    //     },
    // });
    // let invoiceProps: any;
    // if (canShowInvoice) {
    //     invoiceProps = useMany({
    //         resource: "invoices",
    //         ids: tableProps?.dataSource?.map((item) => item?.invoice_id).filter((x) => !!x) ?? [],
    //         queryOptions: {
    //             enabled: !!tableProps?.dataSource,
    //         },
    //     });
    // }
    // invoice data only

    return (
        <List headerButtons={
            <Space>
                {/* <ImportButton /> */}
                <CreateButton />
            </Space>
        } >
            <Table {...tableProps} rowKey="id">
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("invoice_no", sorter)}
                    dataIndex="invoice_no" title="Order #" render={(value, record: any) => {
                        return <>
                            <Flex justify="space-between" align="center" >
                                <ShowButton type="link" icon={false} recordItemId={record.id} >{value}</ShowButton>
                                <NotesCount order_id={record.id} notesCount={(notesCount?.data || []) as any} />
                            </Flex>
                        </>
                    }} />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("project", sorter)}
                    dataIndex="project" title="Project" />

                <Table.Column
                    dataIndex={["customer_name"]}
                    title="Customer"
                    sorter
                    defaultSortOrder={getDefaultSortOrder("customer_name", sorter)}
                    render={(value, record: any) => {
                        if (customerIsLoading) {
                            return <>Loading...</>
                        } else {
                            return <CustomerNameField data={customerData?.data} id={record?.customer_id} />
                        }
                    }
                    }
                />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("status", sorter)}
                    dataIndex="status" title="Status" render={(value: any) => <StatusText status={value} />} />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("placed", sorter)}
                    dataIndex={["placed"]}
                    title="Placed"
                    render={(value: any) => <DateField format="ll" value={value} />}
                />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("checked_in", sorter)}
                    dataIndex={["checked_in"]}
                    title="Checked In"
                    render={(value: any) => value ? <DateField format="ll" value={value} /> : <Text type="secondary">Not set</Text>}
                />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("due", sorter)}
                    dataIndex={["due"]}
                    title="Due"
                    render={(value: any) => value ? <DateField format="ll" value={value} /> : <Text type="secondary">Not set</Text>}
                />
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("n_images_fulfilled", sorter)}
                    dataIndex={['n_images_fulfilled']}
                    title="Shots Fulfilled"
                    render={(values, record: any) => {
                        return `${record.n_images_fulfilled || 0} out of ${record.n_images || 0}`
                    }}
                />
                <Table.Column
                    dataIndex={["assignees"]}
                    title="Assignees"
                    render={(values) => {
                        return values?.filter((x: any) => !!x).map((value: any, index: any) => <TagField key={index} icon={<UserOutlined />} value={value} />)
                    }
                    }
                />
                <Table.Column
                    dataIndex={["tags"]}
                    title="Tags"
                    render={(values: any) => {
                        return values?.filter((x: any) => !!x).map((value: any, index: any) => <TagField key={index} color="purple" value={value} />)
                    }
                    }
                />
                <Table.Column
                    title="Actions"
                    dataIndex="actions"
                    render={(_, record: BaseRecord) => (
                        <Space>
                            {showEditButton && <EditOrderButton id={record.id} />}
                            <ShowButton
                                hideText
                                resource="orders"
                                recordItemId={record.id}
                            />
                        </Space>
                    )}
                />
            </Table>
        </List>
    );
};



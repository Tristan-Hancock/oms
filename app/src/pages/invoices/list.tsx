import React from "react";
import { IResourceComponentsProps, BaseRecord, useMany, useGetIdentity } from "@refinedev/core";
import {
    useTable,
    List,
    ShowButton,
    DateField,
    UrlField,
    getDefaultSortOrder,
    DeleteButton,
} from "@refinedev/antd";
import { Table, Space, Typography, Tooltip } from "antd";
import { CustomerNameField } from "../../components/fields";
import { UserData } from "../../utility/userData";
const { Text } = Typography
export const InvoicesList: React.FC<IResourceComponentsProps> = () => {
    const { tableProps, sorters } = useTable({
        resource: 'invoice_order_details',
        sorters: {
            initial: [
                {
                    field: "id",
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

    const user = useGetIdentity().data as UserData;
    const userRole = user.app_metadata.userrole || 'customer';
    const showEditButton = userRole === 'admin';

    return (
        <List >
            <Table {...tableProps} rowKey="id">

                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("invoice_no", sorters)}
                    dataIndex="invoice_no" title="Invoice No" />
                <Table.Column
                    dataIndex="amount"
                    title="Amount" />
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("date_paid", sorters)}
                    dataIndex="date_paid" title="Date Paid" render={(value) => <DateField format="ll" value={value} />} />
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("url", sorters)}
                    dataIndex={["url"]}
                    title="Invoice URL"
                    render={(value: any) => <UrlField target="_blank" value={value} />}
                />
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("project", sorters)}
                    dataIndex="project" title="Project" />
                <Table.Column
                    sorter
                    defaultSortOrder={getDefaultSortOrder("customer_name", sorters)}
                    dataIndex={["customer_name"]}
                    title="Customer"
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
                    title="Orders"
                    dataIndex="order_ids"
                    render={(value, record: BaseRecord) => (
                        <Space>
                            {Array.isArray(value) && value.map((item) => {
                                return <ShowButton key={item} resource="orders" type="link" icon={false} recordItemId={item} >{item}</ShowButton>
                            })
                            }
                            {
                                (!Array.isArray(value) || value.length == 0) && <Text type="secondary">No orders</Text>
                            }
                        </Space>
                    )}
                />
                <Table.Column
                    title="Actions"
                    dataIndex="actions"
                    render={(value, record: BaseRecord) => (
                        <Space>
                            <Tooltip title={record.order_ids?.length > 0 ? "Cannot Delete Invoice with orders" : "Delete Invoice"}>
                                <DeleteButton disabled={record.order_ids?.length > 0} resource="invoices" recordItemId={record.id} hideText />
                            </Tooltip>
                        </Space>
                    )}
                />

            </Table>
        </List>
    );
};

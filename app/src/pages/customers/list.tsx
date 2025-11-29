import React from "react";
import { IResourceComponentsProps, BaseRecord, useMany, BaseKey } from "@refinedev/core";
import {
    useTable,
    List,
    EditButton,
    ShowButton,
    DateField,
    TagField,
    EmailField,
    BooleanField,
    TextField,
    getDefaultSortOrder,
} from "@refinedev/antd";
import { Table, Space } from "antd";
import { CustomerSpendingField } from "../../components/fields";

export const CustomersList: React.FC<IResourceComponentsProps> = () => {
    const { tableProps, sorters } = useTable({
        syncWithLocation: true,
        sorters: {
            initial: [
                {
                    field: "id",
                    order: "desc",
                },
            ],
        }
    });

    // const { data: customerSpendingData, isLoading: customerSpendingIsLoading } = useMany({
    //     resource: "customer_spending",
    //     ids: tableProps?.dataSource?.map((item) => {
    //         return item.id as BaseKey;
    //     }).filter(x => !!x) ?? [],
    //     queryOptions: {
    //         enabled: !!tableProps?.dataSource,
    //     },
    // });
    return (
        <List>
            <Table {...tableProps} rowKey="id" >
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("id", sorters)}
                    dataIndex="id" title="ID" render={(value) => {
                        return <ShowButton type="link" icon={false} recordItemId={value} >{value}</ShowButton>
                    }} />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("first_name", sorters)}
                    dataIndex="first_name"
                    title="First Name" />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("last_name", sorters)}
                    dataIndex="last_name"
                    title="Last Name" />
                <Table.Column sorter={true} dataIndex="org" title="Org" />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("org", sorters)}
                    dataIndex={["email"]}
                    title="Email"
                    render={(value: any) => <TextField value={value} />}
                />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("since", sorters)}
                    dataIndex={["since"]}
                    title="Since"
                    render={(value: any) => value && <DateField format="ll" value={value} /> || ''}
                />
                {/* <Table.Column
                    dataIndex={["customer_spending"]}
                    title="Total Spent"
                    render={(value, record: any) => {
                        if (customerSpendingIsLoading) {
                            return <>Loading...</>
                        } else {
                            return <CustomerSpendingField data={customerSpendingData?.data} id={record?.id} />
                        }
                    }
                    }
                /> */}
                <Table.Column
                    title="Actions"
                    dataIndex="actions"
                    render={(_, record: BaseRecord) => (
                        <Space>
                            <EditButton
                                hideText
                                size="small"
                                recordItemId={record.id}
                            />
                            <ShowButton
                                hideText
                                size="small"
                                recordItemId={record.id}
                            />
                        </Space>
                    )}
                />
            </Table>
        </List>
    );
};

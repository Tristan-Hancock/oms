import React, { useState } from "react";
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
} from "@refinedev/antd";
import { Table, Space, Typography, TableProps } from "antd";
import StatusText from "../../components/statusText";
import { Tag } from "antd";
import { CustomerNameField, InvoiceNoField, UserNameField } from "../../components/fields";
import { PORTFOLIO_URL_PREFIX } from "../../utility/constants";
import { UserData } from "../../utility/userData";
import { supabaseClient } from "../../utility";
const { Text } = Typography
type OnChange = NonNullable<TableProps<any>['onChange']>;

type GetSingle<T> = T extends (infer U)[] ? U : never;
type Sorts = GetSingle<Parameters<OnChange>[2]>;
export const CustomerOverview: React.FC<IResourceComponentsProps> = () => {
    const user = useGetIdentity().data as UserData;
    const userRole = user.app_metadata.userrole || 'customer';
    const [sortedInfo, setSortedInfo] = useState<Sorts>({});

    const handleChange: OnChange = (pagination, filters, sorter) => {
        setSortedInfo(sorter as Sorts);
    };
    supabaseClient.rpc('get_my_orders', {})

    return <MyOrdersLoader render={(orders) => {

        return <List>
            <Table dataSource={orders} pagination={false} rowKey="id">
                <Table.Column
                    sorter={(a: any, b: any) => a.invoice_no.localeCompare(b.invoice_no)}
                    dataIndex="invoice_no"
                    title="Order #" render={(value) => {
                        return <>{value}</>
                    }} />
                <Table.Column
                    sorter={(a: any, b: any) => a.status.localeCompare(b.status)}
                    dataIndex="status"
                    title="Status"
                    render={(value: any) => <StatusText status={value} />} />
                <Table.Column
                    sorter={(a: any, b: any) => Date.parse(a.placed) - Date.parse(b.placed)}
                    dataIndex={["placed"]}
                    title="Placed"
                    render={(value: any) => <DateField format="ll" value={value} />}
                />
                <Table.Column
                    sorter={(a: any, b: any) => {
                        const future = new Date(9999999999)
                        const x = a.checked_in || future
                        const y = b.checked_in || future
                        return Date.parse(x) - Date.parse(y)
                    }}
                    dataIndex={["checked_in"]}
                    title="Checked In"
                    render={(value: any) => value ? <DateField format="ll" value={value} /> : <Text type="secondary">Not set</Text>}
                />
                <Table.Column
                    sorter={(a: any, b: any) => a.n_images_fulfilled - b.n_images_fulfilled}
                    dataIndex={['n_images_fulfilled']}
                    title="Shots Fulfilled"
                    render={(values, record: any) => {
                        return `${record.n_images_fulfilled || 0} out of ${record.n_images || 0}`
                    }}
                />
                <Table.Column
                    sorter={(a: any, b: any) => a?.portfolio_url?.localeCompare(b.portfolio_url)}
                    dataIndex={["portfolio_url"]}
                    title="Portfolio Url"
                    render={(value: any) => <UrlField target="_blank" value={PORTFOLIO_URL_PREFIX + value} />} />
            </Table>
        </List>
    }} />
};



function MyOrdersLoader(props: {
    render: (orders: any[]) => React.ReactElement
}) {
    const [orders, setOrders] = React.useState<any[]>([])
    const loadData = async () => {
        const { data, error } = await supabaseClient.rpc('get_my_orders', {})
        if (error) {
            throw error
        }
        return data
    }
    React.useEffect(() => {
        loadData().then(setOrders)
    }, [])
    return props.render(orders)
}
import { DateField, EditButton, ShowButton, TagField, UrlField, getDefaultSortOrder, useTable } from "@refinedev/antd";
import { Flex, Form, Space, Table } from "antd";
import Search from "antd/es/input/Search";
import { useState } from "react";
import { CustomerNameField, UserNameField } from "../../components/fields";
import { BaseRecord, useMany } from "@refinedev/core";
import StatusText from "../../components/statusText";
import { Typography } from "antd/lib";
import { PORTFOLIO_URL_PREFIX } from "../../utility/constants";
import { UserOutlined } from "@ant-design/icons";
import { EditOrderButton } from "../orders/editOrderButton";
const { Text } = Typography
// Search for orders and display table of results
export default function SearchPage() {


    const { tableProps, searchFormProps, tableQueryResult, sorters } = useTable({

        resource: "searchable_orders",
        filters: {
            initial: [
                {
                    field: "id",
                    operator: "lt",
                    value: 0
                }
            ]
        },
        sorters: {
            initial: [
                {
                    field: "placed",
                    order: "desc"
                }
            ],
        },
        onSearch: (values: { query: string }) => {
            if (!values.query) {
                return [
                    {
                        field: "id",
                        operator: "lt",
                        value: 0
                    }
                ]
            }
            return [
                {
                    field: "id",
                    operator: "lt",
                    value: null // resets the lt operator
                },
                {
                    field: "search_column",
                    operator: "contains",
                    value: values.query
                },
            ]
        },
        syncWithLocation: false,
    });

    const { data: customerData, isLoading: customerIsLoading } = useMany({
        resource: "customers",
        ids: tableProps?.dataSource?.map((item) => item?.customer_id).filter((x) => !!x) ?? [],
        queryOptions: {
            enabled: !!tableProps?.dataSource,
        },
    });

    const { data: userData, isLoading: userIsLoading } = useMany({
        resource: "users",
        ids: tableProps?.dataSource?.map((item) => item?.user_id).filter((x) => !!x) ?? [],
        queryOptions: {
            enabled: !!tableProps?.dataSource,
        },
    });
    return <>
        <Flex vertical align="center">
            <Form {...searchFormProps}>
                <Form.Item name={"query"}>
                    <Search
                        placeholder="Search for orders"
                        allowClear
                        size="large"
                        enterButton="Search"

                        onSearch={searchFormProps.form?.submit}
                        style={{
                            marginTop: '2rem'
                        }}
                    />
                </Form.Item>
            </Form>
            {/* Table of search results */}
            {tableQueryResult.data?.total === 0 && <Text>No results found</Text>}
            {tableQueryResult?.data?.total != 0 && <Table {...tableProps} rowKey="id">
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("invoice_no", sorters)}
                    dataIndex="invoice_no" title="Order #" render={(value, record: any) => {
                        return <ShowButton type="link" resource="orders" icon={false} recordItemId={record.id} >{record.invoice_no}</ShowButton>
                    }} />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("customer_name", sorters)}
                    dataIndex={["customer_name"]}
                    title="Customer"
                    render={(value, record: any) => {
                        if (customerIsLoading) {
                            return <>Loading...</>
                        } else {
                            return <CustomerNameField data={customerData?.data} id={record.customer_id} />
                        }
                    }
                    }
                />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("project", sorters)}
                    dataIndex="project" title="Project" />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("status", sorters)}
                    dataIndex="status" title="Status" render={(value: any) => <StatusText status={value} />} />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("placed", sorters)}
                    dataIndex={["placed"]}
                    title="Placed"
                    render={(value: any) => <DateField format="ll" value={value} />}
                />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("checked_in", sorters)}
                    dataIndex={["checked_in"]}
                    title="Checked In"
                    render={(value: any) => value ? <DateField format="ll" value={value} /> : <Text type="secondary">Not set</Text>}
                />
                <Table.Column
                    sorter={true}
                    defaultSortOrder={getDefaultSortOrder("due", sorters)}
                    dataIndex={["due"]}
                    title="Due"
                    render={(value: any) => value ? <DateField format="ll" value={value} /> : <Text type="secondary">Not set</Text>}
                />
                <Table.Column
                    sorter={true}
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
                        return values?.filter((x: any) => !!x).map((value: any) => <TagField color="purple" value={value} />)
                    }
                    }
                />
                <Table.Column
                    title="Actions"
                    dataIndex="actions"
                    render={(_, record: BaseRecord) => (
                        <Space>
                            <EditOrderButton
                                id={record.id}
                            />
                            <ShowButton
                                hideText
                                resource="orders"
                                recordItemId={record.id}
                            />
                        </Space>
                    )}
                />
            </Table>}
        </Flex>
    </>
}


function SearchResults({ searchQuery }: { searchQuery: string }) {

    return
}
import { useEffect, useState } from "react"
import { supabaseClient } from "../../utility"
import { Card, Flex, Statistic } from "antd"
import { parse } from "path"

export default function OverviewPage() {



    return <>
        <h1>Overview</h1>
        <OverviewLoader />
    </>
}

interface StatsData {
    statusCounts: { [status: string]: string }
    orderCounts: [string, string]
}

interface RawData {
    statusCounts: [string, string][];
    orderCounts: [string, string];
}


function OverviewLoader() {
    const [data, setData] = useState<StatsData | null>(null)
    const [loading, setLoading] = useState(true)
    const loadData = async () => {
        setLoading(true)
        const { data, error } = await supabaseClient.functions.invoke("stats", { method: "GET" })
        if (error) {
            console.error(error)
        } else {
            setData(parseStatsData(data as RawData));
        }
        setLoading(false)
    }
    useEffect(() => {
        loadData()
    }, [])

    return <>
        {loading && <div>Loading...</div>}
        {data && <Overview data={data} />}
    </>
}


function Overview(props: { data: StatsData }) {
    const statusKeys = [
        'Awaiting Shipment',
        'Awaiting Precheck',
        'Awaiting Photography',
        'In Photography',
        'In Retouching',
        'In Revision',
        'Awaiting Customer Approval',
        'Closed',
        'Cancelled',
    ]
    return <>
        <Flex vertical gap={10}>
            <Flex gap={10}>
                {props.data.statusCounts && statusKeys.map((key) => {
                    if (!props.data.statusCounts[key]) {
                        return <></>
                    }
                    return <Card bordered={false} style={{ width: 300 }} >
                        <Statistic title={key} value={props.data.statusCounts[key]} />
                    </Card>
                })}
            </Flex>
            <Flex gap={10}>
                <Card bordered={false} style={{ width: 300 }} >
                    <Statistic title={"Total Orders"} value={props.data.orderCounts[0]} />
                </Card>
                <Card bordered={false} style={{ width: 300 }} >
                    <Statistic title={'Total Shots'} value={props.data.orderCounts[1]} />
                </Card>

            </Flex>
        </Flex>
        {/* <div>
            <pre>{JSON.stringify(props.data, null, 2)}</pre>
        </div> */}
    </>
}


function parseStatsData(data: RawData): StatsData {

    return {
        statusCounts: data.statusCounts.reduce((acc, [status, count]) => {
            acc[status] = count
            return acc
        }, {} as any),
        orderCounts: data.orderCounts
    }
}
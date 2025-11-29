import { ImportOutlined } from "@ant-design/icons";
import { useModal, useNotificationProvider } from "@refinedev/antd";
import { Button, Checkbox, Flex, Modal } from "antd";
import { useState } from "react";
import { supabaseClient } from "../../utility";

export function ImportButton(props: {}) {
    const [file, setFile] = useState<File | null>(null);
    const { modalProps, close, show } = useModal();
    const notification = useNotificationProvider();
    const [skipOverwriteOrders, setSkipOverwriteOrders] = useState(true);
    const [skipOverwriteCustomers, setSkipOverwriteCustomers] = useState(true);
    const doImport = async () => {
        if (file) {
            const buffer = await file.arrayBuffer();
            const resp = await supabaseClient.functions.invoke("import",
                {
                    body: buffer,
                    headers: {
                        "skip-overwrite-orders": skipOverwriteOrders ? "true" : "",
                        "skip-overwrite-customers": skipOverwriteCustomers ? "true" : "",
                    },
                    method: "POST",
                })

            if (resp.error) {
                notification.open({
                    message: "Failure",
                    description: "An error occurred while importing",
                    type: "error",
                });
            }
            else {
                notification.open({
                    message: "Success",
                    description: "Imported successfully",
                    type: "success",
                });
                close();
                setFile(null);
                setSkipOverwriteCustomers(true);
                setSkipOverwriteOrders(true);
            }
        }
    }

    return <>
        <Button icon={<ImportOutlined />} onClick={() => show()}>Import</Button>
        <Modal
            destroyOnClose
            title="Import Orders"
            onOk={() => {
                doImport();
            }}
            onCancel={() => {
                close();
                setFile(null);
                setSkipOverwriteCustomers(true);
                setSkipOverwriteOrders(true);
            }}
            {...modalProps}
        >
            <Flex vertical>

                <input type="file" accept=".xlsx" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                        setFile(file);
                    }
                }} />

                <Checkbox onChange={(e) => setSkipOverwriteOrders(e.target.checked)}>Do not overwrite existing orders</Checkbox>
                <Checkbox onChange={(e) => setSkipOverwriteCustomers(e.target.checked)}>Do not overwrite existing customers</Checkbox>
            </Flex>

        </Modal>
    </>
}



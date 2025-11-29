import { SmileOutlined } from "@ant-design/icons";
import { Result } from "antd";

export default function ComingSoonPage() {
    return <>
        <Result
            icon={<SmileOutlined />}
            title="Coming Soon"
            subTitle="We are working on it."
        />
    </>
}
import { UploadFile } from "antd/lib/upload/interface";

interface UploadResponse {
    path: string;
}
interface EventArgs<T = UploadResponse> {
    file: UploadFile<T>;
    fileList: Array<UploadFile<T>>;
}

export const normalizeFile = (event: EventArgs) => {
    const { fileList } = event;

    return fileList.map((item) => {
        const { uid, name, type, size, response, percent, status  } = item;

        return {
            uid,
            name,
            path: response?.path,
            type,
            size,
            percent,
            status,
        };
    });
};

export interface IFile {
    name: string;
    percent: number;
    size: number;
    status: "error" | "success" | "done" | "uploading" | "removed";
    type: string;
    uid: string;
    path: string;
}
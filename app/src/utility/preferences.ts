

export function setPageSize(tableName: string, pageSize: number) {
    localStorage.setItem("pageSize:" + tableName, pageSize.toString());
}

export function getPageSize(tableName: string) {
    return parseInt(localStorage.getItem("pageSize:" + tableName) || "10");
}
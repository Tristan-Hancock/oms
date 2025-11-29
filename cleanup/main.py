# takes an input csv file and read it as data frames
#dummy commit
import pandas as pd
import argparse


# rename columns as follows
# fulfilled -> fulfilled_at
# n_shots -> n_images_fulfilled
# close_noticed -> notice_at
def cleanup_input(file_path):
    print("Reading file: ", file_path)
    columns = [
        "name",
        "invoice_no",
        "project",
        "status",
        "return_shipment",
        "fulfilled",
        "close_noticed",
        "n_shots",
        "email",
        "tags",
    ]
    df = pd.read_csv(file_path, usecols=columns)
    df = df.rename(
        columns={
            "fulfilled": "fulfilled_at",
            "n_shots": "n_images_fulfilled",
            "close_noticed": "notice_at",
        }
    )

    return df


# customers are unique email addresses and ther names. The names are not unique so first name for the email is taken
# ignore empty emails
# name is a string with first and last name separated by a space
# create a new data frame with columns email, name for customers
# assign unique id for customer starting with 1
def get_customers(df):
    customers = df[["email", "name"]].dropna(how="all")
    # strip email
    customers["email"] = customers["email"].str.strip()
    customers = customers.groupby("email").first().reset_index()
    # replace none with empty string
    customers["name"] = customers["name"].fillna("")
    customers["first_name"] = customers["name"].apply(
        lambda x: x.split()[0] if len(x.split()) > 0 else None
    )

    customers["last_name"] = customers["name"].apply(
        lambda x: x.split()[1] if len(x.split()) > 1 else None
    )
    customers["id"] = range(1, len(customers) + 1)
    # created_at columns with current date in YYYY-MM-DD HH:mm:ss format
    customers["created_at"] = pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")
    # add unknown customer with id 0 to customers
    unknown = pd.DataFrame(
        [
            {
                "id": 0,
                "created_at": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S"),
                "email": "unknown",
                "name": "unknown",
                "first_name": "unknown",
                "last_name": "unknown",
            }
        ]
    )
    customers = pd.concat([unknown, customers], ignore_index=True)
    return customers


# return df with tag and unique id
def get_tags(df):
    tags = df["tags"].dropna(how="all")
    tags = tags.str.split(",")
    tags = tags.explode()
    tags = tags.str.strip()
    tags = tags.unique()
    return tags


# return invoices df with invoice_no, id, email, first_name, last_name, customer_id
def get_invoice(df, customers):
    invoices = df[["invoice_no", "email", "name", "project"]].dropna(how="all")
    customers = customers[["email", "first_name", "last_name", "id"]]
    invoices = invoices.merge(customers, on="email", how="left")
    invoices = invoices.rename(columns={"id": "customer_id"})
    # customer id as int
    invoices["customer_id"] = invoices["customer_id"].fillna(0).astype(int)
    # create unique id
    invoices["id"] = range(1, len(invoices) + 1)

    # created_at columns with current date in YYYY-MM-DD HH:mm:ss format
    invoices["created_at"] = pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")
    return invoices


# return df with order_id,invoice_id, invoice_no, customer_id, project,status, return_shipment, fulfilled_at, notice_at, n_images_fulfilled
# merge customers(id, first_name, last_name) and include id as customer_id
def get_orders(df, customers, invoices):
    orders = df[
        [
            "invoice_no",
            "email",
            "project",
            "status",
            "return_shipment",
            "fulfilled_at",
            "notice_at",
            "n_images_fulfilled",
            "tags",
        ]
    ].dropna(how="all")
    # merge orders with customer with email as matching key in customers
    orders = orders.merge(customers, left_on="email", right_on="email", how="left")
    # customer_id is not a float its int for non null values , null values with null
    orders["customer_id"] = orders["id"].fillna(0).astype(int)
    orders = orders.drop("id", axis=1)
    # merge orders with invoices with invoice_no as matching key in invoices
    invoice_with_ids = invoices[["invoice_no", "id"]]
    orders = orders.merge(invoice_with_ids, on="invoice_no", how="left")
    orders = orders.drop("invoice_no", axis=1)
    # rename id to invoice_id
    orders = orders.rename(columns={"id": "invoice_id"})

    # make tags with number as strings and remove none values
    orders["tags"] = orders["tags"].fillna("").astype(str)
    # convert comma sepearted tags to json array string formatted with double quotes
    # skip none values and keep the value as string type even if it has numbers
    # strip each tag in array
    # apply only if the split has more than 0 elements
    # skip empty
    orders["tags"] = (
        orders["tags"]
        .str.split(",")
        .apply(lambda x: [tag.strip() for tag in x] if len(x) > 0 else None)
        .apply(lambda x: str(x).replace("'", '"') if x is not None else None)
    )

    # copy n_images_fulfilled to n_images
    orders["n_images"] = orders["n_images_fulfilled"]
    # n_images & n_images_fullfilled are integers
    orders["n_images_fulfilled"] = orders["n_images_fulfilled"].fillna(0).astype(int)
    orders["n_images"] = orders["n_images"].fillna(0).astype(int)

    # created_at columns with current date in YYYY-MM-DD HH:mm:ss format
    orders["created_at"] = pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")
    orders["placed"] = pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")
    # change date format of fulfilled_at and notice_at
    orders["fulfilled_at"] = pd.to_datetime(
        orders["fulfilled_at"], errors="coerce", dayfirst=True
    ).dt.strftime("%Y-%m-%d %H:%M:%S")
    orders["notice_at"] = pd.to_datetime(
        orders["notice_at"], errors="coerce", dayfirst=True
    ).dt.strftime("%Y-%m-%d %H:%M:%S")
    # create unique id for orders
    orders["id"] = range(1, len(orders) + 1)
    return orders


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--file", type=str, help="Input file path")
    args = parser.parse_args()
    df = cleanup_input(args.file)
    customers = get_customers(df)
    # add more empty columns before saving
    # add created_at, org which are empty columns
    customers = customers.reindex(
        columns=[
            "id",
            "created_at",
            "email",
            "org",
            "first_name",
            "last_name",
            "large_customer",
            "mm_contract",
            "nda",
            "per_photo_price",
            "since",
        ]
    )
    # print no. of customers
    print("No. of customers: ", len(customers))
    customers.to_csv("output/customers.csv", index=False)

    invoices = get_invoice(df, customers)
    invoice_columns = [
        "id",
        "created_at",
        "invoice_no",
        "amount",
        "email",
        "first_name",
        "last_name",
        "url",
        "date_paid",
        "customer_id",
        "project",
    ]
    invoices = invoices.reindex(columns=invoice_columns)
    print("No. of invoices: ", len(invoices))
    invoices.to_csv("output/invoices.csv", index=False)
    order_columns = [
        "id",
        "created_at",
        "placed",
        "checked_in",
        "status",
        "due",
        "portfolio_url",
        "customer_id",
        "user_id",
        "tags",
        "n_shots",
        "return_shipment",
        "invoice_id",
        "surface_type",
        "file_type",
        "n_images",
        "return_reminder_date",
        "invoice_no",
        "assignees",
        "project",
        "n_images_fulfilled",
        "fulfilled_at",
        "notice_at",
        "retouching_notes",
        "retouchers",
        "revision_start",
        "revision_due",
    ]
    orders = get_orders(df, customers, invoices)
    orders = orders.reindex(columns=order_columns)
    print("No. of orders: ", len(orders))
    orders.to_csv("output/orders.csv", index=False)

    print(df.head())

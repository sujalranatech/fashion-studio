import { Link } from "react-router-dom";
import { Badge, Table } from "reactstrap";
import { FiBox, FiCreditCard, FiShoppingBag, FiUsers } from "react-icons/fi";
import { formatMoney, StoreHeading, StoreState, useStoreCollection } from "../Ecommerce/storeData";

export default function Dashboard() {
    const orders = useStoreCollection("/orders?limit=6");
    const products = useStoreCollection("/products?stock=OutOfStock&limit=6");
    const customers = useStoreCollection("/customers?limit=1");
    const paidTotal = orders.meta.summary?.revenue || 0;
    const outOfStock = products.items.filter(product => product.inStock === false);
    const metrics = [
        { label: "Paid sales", Icon: FiCreditCard, tone: "success", value: formatMoney(paidTotal), source: orders },
        { label: "Orders", Icon: FiShoppingBag, tone: "primary", value: orders.meta.summary?.total || 0, source: orders },
        { label: "Products", Icon: FiBox, tone: "warning", value: products.meta.summary?.total || 0, source: products },
        { label: "Customers", Icon: FiUsers, tone: "info", value: customers.meta.summary?.total || 0, source: customers },
    ];

    return (
        <div className="page-content"><div className="container-fluid">
            <div className="dashboard-heading">
                <StoreHeading title="Dashboard" description="Sales, orders, and stock at a glance." />
            </div>
            <div className="row g-3 mb-4">
                {metrics.map(({ label, value, source, Icon, tone }) => (
                    <div className="col-sm-6 col-xl-3" key={label}>
                        <div className={`card dashboard-stat dashboard-stat-${tone} h-100 mb-0`}>
                            <div className="card-body">
                            <span className={`dashboard-stat-icon bg-soft-${tone} text-${tone}`}><Icon aria-hidden="true" size={21} /></span>
                        <p className="text-muted mb-2">{label}</p>
                        <strong className="dashboard-stat-value">{source.loading ? "â€¦" : source.error ? "Unavailable" : value}</strong>
                        {source.error && <button className="btn btn-link d-block p-0 mt-2" onClick={source.refresh} aria-label={`Retry ${label}`}>Retry</button>}
                    </div></div></div>
                ))}
            </div>
            <div className="row g-4">
                <section className="col-lg-6 dashboard-panel" aria-labelledby="recent-orders">
                    <header className="card-header d-flex align-items-center justify-content-between gap-3">
                        <h2 className="fs-16 mb-0" id="recent-orders">Recent orders</h2>
                        <Link to="/orders">View orders</Link>
                    </header>
                    {orders.loading || orders.error || !orders.items.length ? (
                        <StoreState loading={orders.loading} error={orders.error} retry={orders.refresh} title="No orders yet">
                            <p>New orders will appear here after checkout.</p>
                        </StoreState>
                    ) : (
                        <div className="table-responsive" tabIndex={0} role="region" aria-label="Recent orders">
                            <Table className="align-middle table-nowrap mb-0">
                                <thead className="table-light"><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Status</th><th scope="col" className="text-end">Total</th></tr></thead>
                                <tbody>
                                    {orders.items.slice(0, 6).map(order => (
                                        <tr key={order.orderId || order._id}>
                                            <td><Link to={`/orders?q=${encodeURIComponent(order.orderId || order._id)}`}>{order.orderId || order._id}</Link></td>
                                            <td>{[order.customer?.firstName, order.customer?.lastName].filter(Boolean).join(" ") || "â€”"}</td>
                                            <td><Badge color={order.status === "DELIVERED" ? "success" : "secondary"}>{order.status || "Processing"}</Badge></td>
                                            <td className="text-end">{formatMoney(Number(order.grandTotal) || 0)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    )}
                </section>
                <section className="col-lg-6 dashboard-panel" aria-labelledby="stock-overview">
                    <header className="card-header d-flex align-items-center justify-content-between gap-3">
                        <h2 className="fs-16 mb-0" id="stock-overview">Inventory</h2>
                        <Link to="/products">View products</Link>
                    </header>
                    {products.loading || products.error || !outOfStock.length ? (
                        <StoreState loading={products.loading} error={products.error} retry={products.refresh} title={products.meta.summary?.total ? "All products are in stock" : "No products yet"}>
                            {!products.meta.summary?.total && <Link to="/products">Manage your catalog</Link>}
                        </StoreState>
                    ) : (
                        <ul className="dashboard-inventory card card-body">
                            {outOfStock.slice(0, 6).map(product => (
                                <li key={product.id || product._id}><strong>{product.name}</strong><span>Out of stock</span></li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div></div>
    );
}

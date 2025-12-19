export default function getTotal(total, amountPerPage) {
    return Math.ceil(total / amountPerPage)
}
# Vamsavruksham API

Base URL: `http://localhost:3000`

## Create Application

`POST /api/applications`

```json
{
  "mobileNo": "9876543210",
  "members": [
    {
      "id": "uuid",
      "name": "Name",
      "age": 40,
      "gender": "Male",
      "status": "Living",
      "relation": "Root",
      "generation": 1,
      "linkedTo": ""
    }
  ]
}
```

Response:

```json
{
  "applicationId": 1,
  "applicationNo": "VV2026000001"
}
```

## Update Application

`PUT /api/applications/:applicationNo`

Uses the same body as create. Replaces the saved family members.

## Search By Mobile

`GET /api/applications/mobile/:mobile`

Returns matching applications with payment details and family members.

## Get Application

`GET /api/applications/:applicationNo`

Returns one application with payment details and family members.

## Create Razorpay Order

`POST /api/payments/create-order`

```json
{
  "applicationId": 1
}
```

Response:

```json
{
  "key": "rzp_test_xxx",
  "orderId": "order_xxx",
  "amount": 9900,
  "currency": "INR"
}
```

## Verify Payment

`POST /api/payments/verify`

```json
{
  "orderId": "order_xxx",
  "paymentId": "pay_xxx",
  "signature": "signature"
}
```

Valid signatures update `payments.payment_status` to `SUCCESS` and `applications.status` to `PAID`.

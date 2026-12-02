import { useState } from "react"

function validate(form) {
  const error = {name:"", price:""}; // Empty string for no errors
  const pricePattern = /^\d+(\.\d{1,2})?$/; // One or more digits followed by an optional decimal point and one or two more digits.

  form.name = form.name.trim();
  form.price = form.price.trim();

  if (form.name.length == 0)
    error.name = "Name is empty";
  else if (form.name.length < 2)
    error.name = "Name must be at least 2 characters";
  else
    error.name = "";

  if (form.price.length == 0)
    error.price = "Price is empty";
  else if (!pricePattern.test(form.price))
    error.price = "Price must be a positive number, up to two decimal places";
  else
    error.price = "";

  return error;
}

function AddProductForm({onAddProduct}) {
  const initialForm = { name:"", price:"", category:"Electronics"}; // Electronics is default category
  const [form, setForm ] = useState(initialForm);
  const initialError = {name:"", price:""};
  const [errorMessage, setError] = useState(initialError);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({...form, [name]: value});
  }

  function handleSubmit(event) {
    event.preventDefault();
    const error = validate(form)
    setError(validate(form));

    if (error.name != "" || error.price != "") {
      return "";
    }
    onAddProduct({ name:form.name, price:Number(form.price), category:form.category});
    setForm(initialForm);
    setError(initialError);
  }

  return (
    <form className="form-section" onSubmit={handleSubmit}>
      <h2>Add a Product</h2>

      <div className="form-row">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" className={errorMessage.name ? 'invalid': ''} value={form.name} type="text" onChange={handleChange}/>
        {errorMessage.name && (<span className="field-error">{errorMessage.name}</span>)}
      </div>

      <div className="form-row">
        <label htmlFor="price">Price</label>
		    <input id="price" name="price" className={errorMessage.price ? 'invalid': ''} value={form.price} type="text" onChange={handleChange}/>
        {errorMessage.price && (<span className="field-error">{errorMessage.price}</span>)}
      </div>

      <div className="form-row">
        <label htmlFor="category">Category</label>
		<select id="category" name="category" value={form.category} onChange={handleChange}>
          <option value="Electronics">Electronics</option>
          <option value="Fitness">Fitness</option>
          <option value="Home">Home</option>
        </select>
      </div>

      <button type="submit" className="btn btn-primary">Add Product</button>
    </form>
  )
}

export default AddProductForm

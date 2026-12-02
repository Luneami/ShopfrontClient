// Nicholas Kulju
import { API_BASE } from '../config.js'

const ProductCard = ({name, price, category, inStock, imageFile, onAddToCart, onUploadImage}) => {
    return (
        <div className="product-card">
            <p>{category}</p>
            <h3>{name}</h3>
            <p>${price.toFixed(2)}</p>
            {inStock ? "" : <span className="badge-outofstock">Out of Stock</span>}
            {imageFile ? (
                <img className="product-image"
                    src={`${API_BASE}/uploads/${imageFile}`}
                    alt={name}
                />
                ) : ( <div className="product-image placeholder">No image</div> )
            }
            <button className="btn btn-primary" onClick={onAddToCart} disabled={!inStock}>{inStock ? "Add to Cart" : "Unavaiable"}</button>
            <input type="file" accept="image/*"
                onChange={e => e.target.files[0] &&
                onUploadImage(e.target.files[0])}
            />
        </div>
    );
}

export default ProductCard;
import { useEffect } from "react";

function DjangoRedirect() {
  useEffect(() => {
    window.location.href = "http://127.0.0.1:8000/airquality/predict_page/";
  }, []);

  return <div>Redirecting to Airth.AIoT dashboard...</div>;
}

export default DjangoRedirect;

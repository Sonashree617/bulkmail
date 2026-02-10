import React, { useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";


function App() {
  const [msg, setmsg] = useState("");
  const [status, setstatus] = useState(false);
  const [emails, setEmails] = useState([]);

  function handlemsg(evt) {
    setmsg(evt.target.value);
  }


  function handlefile(event) {

    const file = event.target.files[0];

    const reader = new FileReader();
    reader.onload = function (e) {

      const data = e.target.result;
      const workbook = XLSX.read(data, { type: "binary" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const emailList = XLSX.utils.sheet_to_json(worksheet, { header: 'A' })
      const totalemail = emailList.map(function (item) { return item.A })
      setEmails(totalemail);

      console.log(totalemail)

    };
    reader.readAsBinaryString(file);

  }

  function send() {
    setstatus(true);

    axios.post("http://localhost:5001/sendemail", { msg: msg, emails: emails })
      .then((res) => {
        alert("Email Sent Successfully");
        setstatus(false);
      })
      .catch((err) => {
        console.log(err);
        alert("Failed to send email");
        setstatus(false);
      });
  }




  return (
    <div>
      <div className="bg-blue-950 text-white text-center">
        <h1 className="text-2xl font-medium px-5 py-3">BulkMail</h1>
      </div>


      <div className="bg-blue-800 text-white text-center">
        <h1 className="font-medium px-5 py-3">
          We can help your business by sending multiple emails at once
        </h1>
      </div>


      <div className="bg-blue-600 text-white text-center">
        <h1 className="font-medium px-5 py-3">Drag and Drop</h1>
      </div>

      <div className="bg-blue-400 flex flex-col items-center text-black px-5 py-3">
        <textarea onChange={handlemsg} value={msg}
          className="bg-yellow-50 w-[80%] h-32 py-2 outline-none px-2 border border-black rounded-md"
          placeholder="Enter the email text..."
        />



        <div>
          <input type="file" onChange={handlefile} className=" bg-yellow-50 border-4 border-dashed py-4 px-4 mt-5 mb-5 cursor-pointer" />
        </div>
        <p>Total emails in the file: {emails.length}</p>
        <button onClick={send}
          className="bg-blue-950 py-2 px-2 mt-2 text-white font-medium rounded-md w-fit">{status ? "Sending..." : "Send"}
        </button>
      </div>

      <div className="bg-blue-300 text-white text-center p-8">
      </div>


      <div className="bg-blue-200 text-white text-center p-8">
      </div>

      <div className="bg-blue-100 text-white text-center p-8">
      </div>

    </div>
  )
}

export default App;


const dbName='agendaCaixaDB';
let db;

const openDB=()=>{
  return new Promise((res,rej)=>{
    const req=indexedDB.open(dbName,1);
    req.onupgradeneeded=e=>{
      db=e.target.result;
      db.createObjectStore('agenda',{keyPath:'id'});
      db.createObjectStore('caixa',{autoIncrement:true});
      db.createObjectStore('files',{autoIncrement:true});
    };
    req.onsuccess=e=>{db=e.target.result;res(db)};
    req.onerror=e=>rej(e);
  });
};

openDB();

// Tabs
document.querySelectorAll('.tab').forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
    b.classList.add('active');
    document.getElementById(b.dataset.tab).classList.add('active');
  };
});

// Agenda
document.getElementById('saveAgenda').onclick=async()=>{
  const tx=db.transaction('agenda','readwrite');
  tx.objectStore('agenda').put({
    id:'today',
    title:agendaTitle.value,
    text:agendaText.value,
    date:new Date().toISOString()
  });
  alert('Agenda salva');
};

// Caixa
document.getElementById('addCx').onclick=()=>{
  const tx=db.transaction('caixa','readwrite');
  tx.objectStore('caixa').add({
    desc:cxDesc.value,
    valor:Number(cxValor.value),
    tipo:cxTipo.value,
    date:new Date().toISOString()
  });
  alert('Lançamento adicionado');
};

// Arquivos
document.getElementById('fileInput').onchange=e=>{
  const file=e.target.files[0];
  const reader=new FileReader();
  reader.onload=()=>{
    const tx=db.transaction('files','readwrite');
    tx.objectStore('files').add({
      name:file.name,
      data:reader.result
    });
    alert('Arquivo salvo');
  };
  reader.readAsDataURL(file);
};

// PDFs
function genPDF(text,title){
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF();
  doc.rect(10,10,190,277);
  doc.text(title,14,20);
  doc.text(text,14,30,{maxWidth:180});
  doc.save(title+'.pdf');
}

document.getElementById('pdfAgenda').onclick=()=>{
  genPDF(agendaText.value,'Agenda');
};
document.getElementById('pdfCaixa').onclick=()=>{
  genPDF('Ver lançamentos no app','Livro Caixa');
};
document.getElementById('pdfTudo').onclick=()=>{
  genPDF(agendaText.value+'\n\nLivro Caixa incluído','Relatório Completo');
};

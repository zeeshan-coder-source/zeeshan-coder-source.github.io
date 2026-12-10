export const fields={
  profile:{name:'Display name',location:'Location',role:'Professional role',headline:'Introduction',about:'Biography',stack:'Technologies (comma-separated)'},
  projects:{title:'Project title',description:'Description',type:'Presentation',url:'Project URL (optional)'},
  process:{title:'Step title',description:'Deliverable and approach'},
  services:{title:'Service name',description:'Description'},
  contact:{heading:'Contact heading',description:'Invitation',email:'Email address',linkedin:'LinkedIn URL'}
};
export function validate(data){
  if(data && data.process===undefined)data.process=[];
  for(const [section,spec] of Object.entries(fields)){
    const collection=section==='projects'||section==='services'||section==='process';
    const rows=collection?data?.[section]:[data?.[section]];
    if(!Array.isArray(rows)||rows.length>60)throw Error('Use up to 60 entries per section.');
    for(const row of rows){
      for(const [key,label] of Object.entries(spec)){
        const v=row?.[key];
        if(typeof v!=='string'||(!v.trim()&&key!=='url')||v.length>3500)throw Error('Check '+label+' in '+section+'.');
        if((key==='url'||key==='linkedin')&&v){let url;try{url=new URL(v)}catch{}if(url?.protocol!=='https:')throw Error(label+' needs a full HTTPS address.')}
        if(key==='type'&&!['configurator','project','typography'].includes(v))throw Error('Select a project presentation.');
        if(key==='email'&&!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v))throw Error('Enter a valid email address.');
      }
    }
  }
  if(data.projects.filter(p=>p.type==='configurator').length>1)throw Error('Only one entry can use the notebook demo.');
  return data;
}

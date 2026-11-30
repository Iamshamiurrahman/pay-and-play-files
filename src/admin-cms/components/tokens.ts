// @ts-nocheck
export const tokens={colors:{cream:'#F6F5F1',beige:'#F3EFE5',charcoal:'#242521',muted:'#71736A',border:'#DEDFD7',orange:'#D94B25',sage:'#DBE5DA',peach:'#F1D5C5',lavender:'#E4DFF1',white:'#FFFFFF'},fonts:{heading:'"DM Sans", sans-serif',body:'"Geist", sans-serif'},radius:{control:8,card:12},sizes:{storeButton:53,adminButton:40,storeInput:56,adminInput:44},spacing:[4,8,12,16,24,32,48,64,96]} as const;
export const formatTaka=(value:number)=>`৳ ${new Intl.NumberFormat('en-BD',{maximumFractionDigits:0}).format(value)}`;
